import { localMemorySearch, localMemoryGet } from "../memory-layer/index.js";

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
  // Compatibility helper: returns search results in candidate-like format.
  const res = localMemorySearch({ query: "memory", maxResults: 50, minScore: 0 }, { workspaceDir });
  return (res.results || []).map((r) => ({ path: r.path, text: r.snippet || "" }));
}

export function buildMemoryContext(params) {
  const { query, workspaceDir, maxSnippets = 4, maxCharsPerSnippet = 500 } = params;

  const search = localMemorySearch(
    { query, maxResults: maxSnippets, minScore: 0 },
    { workspaceDir },
  );

  const ranked = [];
  for (const hit of search.results || []) {
    const block = localMemoryGet(
      {
        path: hit.path,
        from: hit.from || 1,
        lines: 12,
      },
      { workspaceDir },
    );
    const compact = String(block.text || "").replace(/\s+/g, " ").trim().slice(0, maxCharsPerSnippet);
    ranked.push({
      path: hit.path,
      score: hit.score,
      snippet: compact,
      from: hit.from,
      to: hit.to,
    });
  }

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
