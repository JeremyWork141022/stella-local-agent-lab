import fs from "node:fs/promises";
import path from "node:path";
import { createCanvas } from "@napi-rs/canvas";

let pdfJsPromise;
async function loadPdfJs() {
  if (!pdfJsPromise) {
    pdfJsPromise = import("pdfjs-dist/legacy/build/pdf.mjs");
  }
  return pdfJsPromise;
}

export async function extractPdfContent({
  pdfPath,
  maxPages = Number(process.env.PDF_MAX_PAGES || 4),
  minTextChars = Number(process.env.PDF_MIN_TEXT_CHARS || 200),
  maxPixels = Number(process.env.PDF_MAX_PIXELS || 4_000_000),
  renderFallback = true,
  imageOutputDir = null
}) {
  if (!pdfPath) throw new Error("pdfPath is required");

  const fileBuffer = await fs.readFile(pdfPath);
  const { getDocument } = await loadPdfJs();

  const pdf = await getDocument({
    data: new Uint8Array(fileBuffer),
    disableWorker: true
  }).promise;

  const pageCount = Math.min(pdf.numPages, maxPages);
  const textParts = [];

  for (let pageNum = 1; pageNum <= pageCount; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ("str" in item ? String(item.str) : ""))
      .filter(Boolean)
      .join(" ")
      .trim();

    if (pageText) {
      textParts.push(`--- Page ${pageNum} ---\n${pageText}`);
    }
  }

  const text = textParts.join("\n\n").trim();
  const result = {
    source: pdfPath,
    pagesParsed: pageCount,
    text,
    usedImageFallback: false,
    images: []
  };

  if (text.length >= minTextChars || !renderFallback) {
    return result;
  }

  result.usedImageFallback = true;

  for (let pageNum = 1; pageNum <= pageCount; pageNum += 1) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1 });

    const pagePixels = viewport.width * viewport.height;
    const scale = Math.min(1, Math.sqrt(Math.max(1, maxPixels) / Math.max(1, pagePixels)));
    const scaledViewport = page.getViewport({ scale: Math.max(0.1, scale) });

    const width = Math.ceil(scaledViewport.width);
    const height = Math.ceil(scaledViewport.height);
    const canvas = createCanvas(width, height);
    const context = canvas.getContext("2d");

    await page.render({
      canvasContext: context,
      viewport: scaledViewport
    }).promise;

    const pngBuffer = canvas.toBuffer("image/png");
    const image = {
      page: pageNum,
      mimeType: "image/png",
      base64: pngBuffer.toString("base64")
    };

    if (imageOutputDir) {
      await fs.mkdir(imageOutputDir, { recursive: true });
      const outputFile = path.join(imageOutputDir, `page-${pageNum}.png`);
      await fs.writeFile(outputFile, pngBuffer);
      image.path = outputFile;
    }

    result.images.push(image);
  }

  return result;
}

export function buildFredaiPrompt({ pdfResult, userQuestion }) {
  const question = (userQuestion || "Please summarize this PDF.").trim();
  const extractedText = (pdfResult?.text || "").trim();

  if (extractedText) {
    return [
      "You are given text extracted from a PDF.",
      "Use only this content to answer the user.",
      "",
      `User question: ${question}`,
      "",
      "PDF extracted text:",
      extractedText
    ].join("\n");
  }

  const fallbackNote = pdfResult?.usedImageFallback
    ? `No reliable embedded text was found. ${pdfResult.images?.length || 0} page image(s) were rendered as fallback.`
    : "No text could be extracted from PDF.";

  return [
    "You are given a PDF ingestion result.",
    fallbackNote,
    `User question: ${question}`,
    "If content is missing, say so clearly."
  ].join("\n");
}
