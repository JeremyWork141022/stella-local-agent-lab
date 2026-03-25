# BUILD_LOG

## 2026-03-25

- Created project `research/fredai-pdf-bridge`.
- Implemented OpenClaw-style PDF ingestion flow in JS:
  - text extraction via `pdfjs-dist`
  - short-text fallback page rendering via `@napi-rs/canvas`
- Implemented FredAI API bridge using OpenAI-compatible JS SDK (`openai`) with env-based config.
- Added CLI entrypoint:
  - `--pdf`
  - `--question`
  - `--dry-run`
  - `--images-dir`
- Added smoke test script that can run with `TEST_PDF_PATH`.
- Added `.env.example` and full run/test instructions in `README.md`.
- Added `.env.clean.template` for quick copy/paste in complex existing environments.
- Added explicit end-to-end usage flow section in `README.md`.
