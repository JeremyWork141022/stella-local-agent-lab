export function normalizeMemorySearchParams(input = {}) {
  return {
    query: String(input.query || "").trim(),
    maxResults: Number.isFinite(input.maxResults) ? Math.max(1, Math.floor(input.maxResults)) : 8,
    minScore: Number.isFinite(input.minScore) ? Number(input.minScore) : 0,
  };
}

export function normalizeMemoryGetParams(input = {}) {
  return {
    path: String(input.path || "").trim(),
    from: Number.isFinite(input.from) ? Math.max(1, Math.floor(input.from)) : 1,
    lines: Number.isFinite(input.lines) ? Math.max(1, Math.floor(input.lines)) : 80,
  };
}
