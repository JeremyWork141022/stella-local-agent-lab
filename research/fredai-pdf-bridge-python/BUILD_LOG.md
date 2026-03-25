# BUILD_LOG

## 2026-03-25

- Created `research/fredai-pdf-bridge-python`.
- Implemented Python end-to-end pipeline to mimic OpenClaw PDF strategy:
  - text extraction first
  - fallback page image rendering when text is too short
  - page and pixel caps
- Added FredAI connector with multiple auth modes:
  - API key
  - bearer token
  - OAuth client credentials
  - optional custom enterprise headers
- Added CLI runner and smoke test.
- Added clean `.env` template + full README run/test instructions.
