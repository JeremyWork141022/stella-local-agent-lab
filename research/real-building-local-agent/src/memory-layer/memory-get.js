import { existsSync, readFileSync } from "node:fs";
import { join, normalize } from "node:path";
import { normalizeMemoryGetParams } from "./contracts.js";

function assertSafeRelativeMemoryPath(relPath) {
  const cleaned = normalize(relPath).replace(/^\/+/, "");
  if (!cleaned.endsWith(".md")) {
    throw new Error("memory_get only allows .md files");
  }
  if (!(cleaned === "MEMORY.md" || cleaned.startsWith("memory/"))) {
    throw new Error("memory_get path must be MEMORY.md or memory/*.md");
  }
  if (cleaned.includes("..")) {
    throw new Error("memory_get path traversal denied");
  }
  return cleaned;
}

export function localMemoryGet(input, opts = {}) {
  const p = normalizeMemoryGetParams(input);
  if (!p.path) throw new Error("path is required");

  const safeRel = assertSafeRelativeMemoryPath(p.path);
  const workspaceDir = opts.workspaceDir || process.cwd();
  const abs = join(workspaceDir, safeRel);

  if (!existsSync(abs)) {
    throw new Error(`memory file not found: ${safeRel}`);
  }

  const lines = readFileSync(abs, "utf8").split(/\r?\n/);
  const start = p.from;
  const end = Math.min(lines.length, start + p.lines - 1);
  const text = lines.slice(start - 1, end).join("\n");

  return {
    path: safeRel,
    from: start,
    lines: p.lines,
    to: end,
    text,
  };
}
