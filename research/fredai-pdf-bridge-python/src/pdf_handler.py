from __future__ import annotations

import base64
import math
from dataclasses import dataclass, asdict
from pathlib import Path
from typing import Optional

from pypdf import PdfReader
import fitz  # PyMuPDF


@dataclass
class RenderedImage:
    page: int
    mime_type: str
    base64_data: str
    path: Optional[str] = None


@dataclass
class PdfExtractionResult:
    source: str
    pages_parsed: int
    text: str
    used_image_fallback: bool
    images: list[RenderedImage]

    def to_dict(self):
        out = asdict(self)
        out["images"] = [asdict(i) for i in self.images]
        return out


def extract_pdf_content(
    pdf_path: str,
    max_pages: int = 4,
    min_text_chars: int = 200,
    max_pixels: int = 4_000_000,
    render_fallback: bool = True,
    image_output_dir: Optional[str] = None,
) -> PdfExtractionResult:
    """
    OpenClaw-style behavior (simplified):
    1) Extract text from first N pages.
    2) If text length >= min_text_chars, return text only.
    3) Else render pages to PNG with max pixel budget and return images.
    """
    source = str(Path(pdf_path).resolve())

    reader = PdfReader(source)
    page_count = min(len(reader.pages), max_pages)

    text_parts: list[str] = []
    for idx in range(page_count):
        page = reader.pages[idx]
        page_text = (page.extract_text() or "").strip()
        if page_text:
            text_parts.append(f"--- Page {idx + 1} ---\n{page_text}")

    text = "\n\n".join(text_parts).strip()

    result = PdfExtractionResult(
        source=source,
        pages_parsed=page_count,
        text=text,
        used_image_fallback=False,
        images=[],
    )

    if len(text) >= min_text_chars or not render_fallback:
        return result

    result.used_image_fallback = True
    doc = fitz.open(source)

    output_dir_path: Optional[Path] = None
    if image_output_dir:
        output_dir_path = Path(image_output_dir).resolve()
        output_dir_path.mkdir(parents=True, exist_ok=True)

    for i in range(page_count):
        page = doc.load_page(i)
        rect = page.rect
        width = max(1.0, float(rect.width))
        height = max(1.0, float(rect.height))
        page_pixels = width * height

        scale = 1.0
        if page_pixels > max_pixels:
            scale = max(0.1, math.sqrt(max_pixels / page_pixels))

        matrix = fitz.Matrix(scale, scale)
        pix = page.get_pixmap(matrix=matrix, alpha=False)
        png_bytes = pix.tobytes("png")

        image_path = None
        if output_dir_path:
            p = output_dir_path / f"page-{i + 1}.png"
            p.write_bytes(png_bytes)
            image_path = str(p)

        result.images.append(
            RenderedImage(
                page=i + 1,
                mime_type="image/png",
                base64_data=base64.b64encode(png_bytes).decode("utf-8"),
                path=image_path,
            )
        )

    return result


def build_fredai_prompt(pdf_result: PdfExtractionResult, user_question: Optional[str]) -> str:
    question = (user_question or "Please summarize this PDF.").strip()
    extracted_text = (pdf_result.text or "").strip()

    if extracted_text:
        return "\n".join(
            [
                "You are given text extracted from a PDF.",
                "Use only this content to answer the user.",
                "",
                f"User question: {question}",
                "",
                "PDF extracted text:",
                extracted_text,
            ]
        )

    fallback_note = (
        f"No reliable embedded text was found. {len(pdf_result.images)} page image(s) were rendered as fallback."
        if pdf_result.used_image_fallback
        else "No text could be extracted from PDF."
    )

    return "\n".join(
        [
            "You are given a PDF ingestion result.",
            fallback_note,
            f"User question: {question}",
            "If content is missing, say so clearly.",
        ]
    )
