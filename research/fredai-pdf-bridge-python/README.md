# FredAI PDF Bridge (Python)

Python version of the same core behavior you requested:

1. **PDF handling (OpenClaw-style logic)**
   - parse first N pages
   - extract text first
   - if extracted text is below threshold, render page images (PNG) as fallback
2. **Send prompt to FredAI API**
   - default OpenAI-compatible `/chat/completions`
   - supports API key OR bearer token OR OAuth client-credentials flow

---

## Project files

- `src/pdf_handler.py` → OpenClaw-style PDF extraction + fallback render
- `src/fredai_client.py` → FredAI API auth + call
- `src/main.py` → CLI entry
- `tests/smoke_test.py` → smoke test
- `.env.clean.template` → env template
- `requirements.txt` → Python packages

---

## Install

```bash
cd /Users/stella/.openclaw/workspace/research/fredai-pdf-bridge-python
python -m venv .venv
```

### Windows
```bash
.venv\Scripts\activate
```

### macOS/Linux
```bash
source .venv/bin/activate
```

Install dependencies:
```bash
pip install -r requirements.txt
```

---

## Configure `.env`

Copy template:

```bash
cp .env.clean.template .env
```

Fill values according to your enterprise FredAI setup.

### Required minimum
- `FREDAI_BASE_URL`
- `FREDAI_MODEL`
- and one auth mode:
  - `FREDAI_API_KEY`, or
  - `FREDAI_BEARER_TOKEN`, or
  - OAuth (`FREDAI_TOKEN_URL` + `FREDAI_CLIENT_ID` + `FREDAI_CLIENT_SECRET`)

---

## Run

### Dry run (no API call)
```bash
python src/main.py --pdf "C:\path\to\file.pdf" --question "Summarize this" --dry-run --images-dir "./tmp/pages"
```

### Real FredAI call
```bash
python src/main.py --pdf "C:\path\to\file.pdf" --question "Summarize this PDF"
```

Optional: write extraction JSON
```bash
python src/main.py --pdf "C:\path\to\file.pdf" --result-json "./tmp/result.json" --dry-run
```

---

## Test

Set test PDF path:

### Windows PowerShell
```bash
$env:TEST_PDF_PATH="C:\path\to\sample.pdf"
python tests/smoke_test.py
```

### macOS/Linux
```bash
export TEST_PDF_PATH=/path/to/sample.pdf
python tests/smoke_test.py
```

---

## Notes on “exactly like OpenClaw”

This implementation mirrors OpenClaw’s *strategy* for PDF input:
- text-first extraction
- short-text threshold fallback to page rendering
- caps for pages/pixels

OpenClaw itself uses JS libs (`pdfjs-dist`, `@napi-rs/canvas`),
while this Python version uses:
- `pypdf` for text extraction
- `PyMuPDF` for page rendering

Behavior is intentionally aligned while being native Python end-to-end.
