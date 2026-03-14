import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

export function scoreSnippet(query, snippet) {
  const q = new Set(tokenize(query));
  if (q.size === 0) return 0;
  const s = tokenize(snippet);
  if (s.length === 0) return 0;
  let hits = 0;
  for (const tok of s) if (q.has(tok)) hits += 1;
  return hits / Math.max(1, Math.sqrt(s.length));
}

export function loadMemoryCandidates(workspaceDir) {
  const out = [];
  const memoryRoot = join(workspaceDir, "MEMORY.md");
  if (existsSync(memoryRoot)) {
    out.push({ path: "MEMORY.md", text: readFileSync(memoryRoot, "utf8") });
  }

  const memoryDir = join(workspaceDir, "memory");
  if (existsSync(memoryDir)) {
    for (const name of readdirSync(memoryDir)) {
      if (!name.endsWith(".md")) continue;
      const abs = join(memoryDir, name);
      out.push({ path: `memory/${name}`, text: readFileSync(abs, "utf8") });
    }
  }
  return out;
}

export function buildMemoryContext(params) {
  const { query, workspaceDir, maxSnippets = 4, maxCharsPerSnippet = 500 } = params;
  const candidates = loadMemoryCandidates(workspaceDir);

  const ranked = candidates
    .map((entry) => {
      const compact = entry.text.replace(/\s+/g, " ").trim();
      const snippet = compact.slice(0, maxCharsPerSnippet);
      return {
        path: entry.path,
        score: scoreSnippet(query, snippet),
        snippet,
      };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSnippets);

  return ranked;
}

export function normalizeHistoryMessages(historyResult, maxTurns = 10) {
  const messages = Array.isArray(historyResult?.messages)
    ? historyResult.messages
    : Array.isArray(historyResult?.gatewayResult?.messages)
      ? historyResult.gatewayResult.messages
      : [];

  const sliced = messages.slice(-maxTurns);
  return sliced.map((m) => ({
    role: m?.role || "unknown",
    content: typeof m?.content === "string" ? m.content : JSON.stringify(m?.content ?? ""),
  }));
}

export function composeSystemPromptSections(params) {
  const { baseIdentity, policyText, memorySnippets } = params;
  return {
    identity: baseIdentity,
    policy: policyText,
    memory: memorySnippets.map((m) => `Source: ${m.path}\n${m.snippet}`).join("\n\n"),
  };
}
