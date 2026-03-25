# FredAI PDF Bridge (JS)

A minimal project under `research/` that mirrors OpenClaw’s PDF handling approach in a simplified way:

1. **PDF handling**: text extraction first (`pdfjs-dist`), image render fallback (`@napi-rs/canvas`) if text is too short.
2. **LLM call**: sends final text prompt to **FredAI** via OpenAI-compatible JS SDK.

---

## What this does

- Input: user uploaded PDF path
- Pipeline:
  - parse up to N pages
  - extract text
  - if extracted text is too short, render pages to PNG as fallback metadata
  - build text prompt
  - call FredAI Chat Completions API
- Output: model answer in terminal

> Note: this version sends **text prompt** to FredAI (not raw PDF binary).

---

## Dependencies

- `pdfjs-dist` (same core parser OpenClaw uses)
- `@napi-rs/canvas` (same fallback render dependency OpenClaw uses)
- `openai` JS SDK (for OpenAI-compatible FredAI endpoint)
- `dotenv`

---

## Setup

### 1) Install

```bash
cd /Users/stella/.openclaw/workspace/research/fredai-pdf-bridge
npm install
```

### 2) Configure env

You said you already have a `.env` file. Put/confirm these keys inside it:

```env
FREDAI_BASE_URL=https://your-fredai-host/v1
FREDAI_API_KEY=your_fredai_api_key
FREDAI_MODEL=your_model_name

# Optional
FREDAI_TEMPERATURE=0.2
PDF_MAX_PAGES=4
PDF_MIN_TEXT_CHARS=200
PDF_MAX_PIXELS=4000000
```

If you want a clean template, copy from `.env.clean.template` (or `.env.example`).

---

## Overall flow (how to use end-to-end)

1. User uploads/provides a PDF path.
2. `src/pdf-handler.js` extracts PDF text with `pdfjs-dist`.
3. If extracted text is too short, page images are rendered with `@napi-rs/canvas`.
4. Prompt text is built from extracted content.
5. `src/fredai-client.js` sends prompt to FredAI (`chat.completions`).
6. CLI prints model response.

---

## Run

### Dry run (no API call)

Use this first to verify PDF parsing and prompt generation:

```bash
node src/index.js --pdf /absolute/path/to/your.pdf --question "Summarize this" --dry-run --images-dir ./tmp/pages
```

What you should see:
- pages parsed
- extracted text length
- whether image fallback was used
- prompt preview

### Real call to FredAI

```bash
node src/index.js --pdf /absolute/path/to/your.pdf --question "Summarize this PDF"
```

---

## Test

This project includes a smoke test.

### 1) set a test PDF path

```bash
export TEST_PDF_PATH=/absolute/path/to/sample.pdf
```

### 2) run test

```bash
npm test
```

If `TEST_PDF_PATH` is not set, test will skip intentionally.

---

## File structure

- `src/pdf-handler.js` → PDF extraction + image fallback + prompt building
- `src/fredai-client.js` → FredAI API client wrapper
- `src/index.js` → CLI entry point
- `test/smoke.test.js` → smoke test
- `.env.example` → env template

---

## Notes

- This is intentionally minimal.
- If you later want parity with full OpenClaw behavior, next step is adding model-based image understanding for scanned pages (or OCR layer) before final prompt assembly.
