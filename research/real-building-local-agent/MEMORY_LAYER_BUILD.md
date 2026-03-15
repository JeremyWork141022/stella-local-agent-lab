# Memory Layer Build Log (Local `memory_search` + `memory_get` contracts)

Date: 2026-03-14
Project: `research/real-building-local-agent`

## Goal
Implement local `memory_search` and `memory_get` interfaces with contracts aligned to OpenClaw usage pattern, then wire orchestration to use them.

## Files added

- `src/memory-layer/contracts.js`
- `src/memory-layer/memory-search.js`
- `src/memory-layer/memory-get.js`
- `src/memory-layer/index.js`
- `test/memory-layer.test.js`

## Contract behavior implemented

### `localMemorySearch(input, opts)`
Input:
- `query` (string)
- `maxResults` (default 8)
- `minScore` (default 0)
- `opts.workspaceDir`

Output:
- `{ results, provider, citations, mode }`
- each result includes:
  - `path`
  - `score`
  - `from`
  - `to`
  - `snippet`

Search scope:
- `MEMORY.md`
- `memory/*.md`

### `localMemoryGet(input, opts)`
Input:
- `path` (must be `MEMORY.md` or under `memory/*.md`)
- `from` line (default 1)
- `lines` count (default 80)

Output:
- `{ path, from, lines, to, text }`

Safety rules:
- deny path traversal
- deny non-markdown paths
- deny paths outside memory scope

## Orchestration integration

Updated:
- `src/orchestration-layer/context-builder.js`

Behavior now:
1. run `localMemorySearch(query)`
2. for each hit, run `localMemoryGet(path, from, lines)`
3. compact and cap snippet size
4. return ranked memory snippets for context package

This replaces previous direct file scanning in context builder and aligns flow to OpenClaw-like `memory_search -> memory_get` usage.

## Tests

- `test/memory-layer.test.js`
  - search returns ranked results
  - get returns bounded line range
  - get blocks unsafe path

## Clarification requested by user

### “Session transcript parity” means:
Matching OpenClaw behavior for transcript persistence/replay lifecycle:
- where transcript is stored
- how runs append user/assistant/tool messages
- how history is bounded/sanitized
- how abort/partial and compaction semantics are handled

This layer does **not** complete transcript parity yet; it specifically adds memory interface parity.
