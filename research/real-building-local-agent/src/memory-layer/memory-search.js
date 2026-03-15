import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { normalizeMemorySearchParams } from "./contracts.js";

function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function scoreText(query, text) {
  const q = new Set(tokenize(query));
  if (!q.size) return 0;
  const toks = tokenize(text);
  if (!toks.length) return 0;
  let hits = 0;
  for (const t of toks) if (q.has(t)) hits += 1;
  return hits / Math.max(1, Math.sqrt(toks.length));
}

function collectMemoryFiles(workspaceDir) {
  const files = [];
  const rootMemory = join(workspaceDir, "MEMORY.md");
  if (existsSync(rootMemory)) files.push({ rel: "MEMORY.md", abs: rootMemory });

  const memDir = join(workspaceDir, "memory");
  if (existsSync(memDir)) {
    for (const n of readdirSync(memDir)) {
      if (!n.endsWith(".md")) continue;
      files.push({ rel: `memory/${n}`, abs: join(memDir, n) });
    }
  }
  return files;
}

function findBestLineWindow(lines, query) {
  let best = { score: 0, start: 1, end: Math.min(lines.length, 12), text: "" };
  for (let i = 0; i < lines.length; i += 1) {
    const end = Math.min(lines.length, i + 12);
    const chunk = lines.slice(i, end).join("\n").trim();
    if (!chunk) continue;
    const score = scoreText(query, chunk);
    if (score > best.score) {
      best = { score, start: i + 1, end, text: chunk };
    }
  }
  return best;
}

export function localMemorySearch(input, opts = {}) {
  const p = normalizeMemorySearchParams(input);
  if (!p.query) {
    return { results: [], provider: "local", citations: "auto", mode: "fts-only" };
  }

  const workspaceDir = opts.workspaceDir || process.cwd();
  const files = collectMemoryFiles(workspaceDir);
  const results = [];

  for (const file of files) {
    const content = readFileSync(file.abs, "utf8");
    const lines = content.split(/\r?\n/);
    const window = findBestLineWindow(lines, p.query);
    if (window.score < p.minScore || !window.text) continue;

    results.push({
      path: file.rel,
      score: Number(window.score.toFixed(4)),
      from: window.start,
      to: window.end,
      snippet: window.text,
    });
  }

  results.sort((a, b) => b.score - a.score);
  return {
    results: results.slice(0, p.maxResults),
    provider: "local",
    citations: "auto",
    mode: "fts-only",
  };
}
