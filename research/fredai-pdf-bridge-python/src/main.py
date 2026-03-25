from __future__ import annotations

import argparse
import json
from pathlib import Path

from dotenv import load_dotenv

from pdf_handler import extract_pdf_content, build_fredai_prompt
from fredai_client import ask_fredai


def parse_args():
    p = argparse.ArgumentParser(description="OpenClaw-style PDF ingestion + FredAI bridge (Python)")
    p.add_argument("--pdf", required=True, help="Path to PDF file")
    p.add_argument("--question", default="Please summarize this PDF.", help="User question")
    p.add_argument("--dry-run", action="store_true", help="Build prompt only; do not call FredAI")
    p.add_argument("--images-dir", default=None, help="Optional output folder for rendered fallback page images")
    p.add_argument("--result-json", default=None, help="Optional path to save extraction result JSON")
    return p.parse_args()


def main():
    load_dotenv()
    args = parse_args()

    pdf_path = str(Path(args.pdf).resolve())
    result = extract_pdf_content(
        pdf_path=pdf_path,
        render_fallback=True,
        image_output_dir=args.images_dir,
    )

    if args.result_json:
        out = Path(args.result_json).resolve()
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps(result.to_dict(), ensure_ascii=False, indent=2), encoding="utf-8")

    prompt = build_fredai_prompt(result, args.question)

    if args.dry_run:
        print("=== DRY RUN ===")
        print(
            {
                "source": result.source,
                "pagesParsed": result.pages_parsed,
                "textChars": len(result.text),
                "usedImageFallback": result.used_image_fallback,
                "renderedImages": len(result.images),
            }
        )
        print("\nPrompt preview:\n")
        print(prompt[:3000])
        return

    response = ask_fredai(prompt)
    print("=== FredAI Response ===")
    print(response.text or "(empty response)")
    if response.usage:
        print("\n=== Usage ===")
        print(response.usage)


if __name__ == "__main__":
    main()
