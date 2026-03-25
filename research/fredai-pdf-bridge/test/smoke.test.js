import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { extractPdfContent, buildFredaiPrompt } from "../src/pdf-handler.js";

async function run() {
  const sample = process.env.TEST_PDF_PATH;
  if (!sample) {
    console.log("SKIP: set TEST_PDF_PATH to run smoke test.");
    return;
  }

  const pdfPath = path.resolve(sample);
  await fs.access(pdfPath);

  const result = await extractPdfContent({
    pdfPath,
    renderFallback: true,
    imageOutputDir: path.resolve("./tmp/test-pages")
  });

  const prompt = buildFredaiPrompt({
    pdfResult: result,
    userQuestion: "What is this PDF about?"
  });

  console.log("Smoke test OK", {
    pagesParsed: result.pagesParsed,
    textChars: result.text.length,
    usedImageFallback: result.usedImageFallback,
    renderedImages: result.images.length,
    promptChars: prompt.length
  });
}

run().catch((err) => {
  console.error("Smoke test failed:", err?.message || err);
  process.exit(1);
});
