from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv

from src.pdf_handler import extract_pdf_content, build_fredai_prompt


def main():
    load_dotenv()
    sample = os.getenv("TEST_PDF_PATH", "").strip()
    if not sample:
        print("SKIP: set TEST_PDF_PATH to run smoke test.")
        return

    pdf_path = Path(sample).resolve()
    if not pdf_path.exists():
        raise FileNotFoundError(f"TEST_PDF_PATH not found: {pdf_path}")

    result = extract_pdf_content(
        pdf_path=str(pdf_path),
        render_fallback=True,
        image_output_dir=str(Path("./tmp/test-pages").resolve()),
    )
    prompt = build_fredai_prompt(result, "What is this PDF about?")

    print(
        "Smoke test OK",
        {
            "pagesParsed": result.pages_parsed,
            "textChars": len(result.text),
            "usedImageFallback": result.used_image_fallback,
            "renderedImages": len(result.images),
            "promptChars": len(prompt),
        },
    )


if __name__ == "__main__":
    main()
