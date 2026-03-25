import "dotenv/config";
import path from "node:path";
import { extractPdfContent, buildFredaiPrompt } from "./pdf-handler.js";
import { askFredai } from "./fredai-client.js";

function parseArgs(argv) {
  const args = { dryRun: false };
  for (let i = 0; i < argv.length; i += 1) {
    const cur = argv[i];
    if (cur === "--pdf") args.pdf = argv[++i];
    else if (cur === "--question") args.question = argv[++i];
    else if (cur === "--dry-run") args.dryRun = true;
    else if (cur === "--images-dir") args.imagesDir = argv[++i];
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (!args.pdf) {
    console.error("Usage: node src/index.js --pdf <path/to/file.pdf> [--question \"...\"] [--dry-run] [--images-dir ./tmp/pages]");
    process.exit(1);
  }

  const pdfPath = path.resolve(args.pdf);
  const imageOutputDir = args.imagesDir ? path.resolve(args.imagesDir) : null;

  const pdfResult = await extractPdfContent({
    pdfPath,
    imageOutputDir,
    renderFallback: true
  });

  const prompt = buildFredaiPrompt({
    pdfResult,
    userQuestion: args.question
  });

  if (args.dryRun) {
    console.log("=== DRY RUN ===");
    console.log("pdfResult summary:", {
      source: pdfResult.source,
      pagesParsed: pdfResult.pagesParsed,
      textChars: pdfResult.text.length,
      usedImageFallback: pdfResult.usedImageFallback,
      renderedImages: pdfResult.images.length
    });
    console.log("\nPrompt preview:\n");
    console.log(prompt.slice(0, 3000));
    return;
  }

  const result = await askFredai({ prompt });
  console.log("=== FredAI Response ===");
  console.log(result.text || "(empty response)");
  if (result.usage) {
    console.log("\n=== Usage ===");
    console.log(result.usage);
  }
}

main().catch((err) => {
  console.error("Fatal:", err?.message || err);
  process.exit(1);
});
