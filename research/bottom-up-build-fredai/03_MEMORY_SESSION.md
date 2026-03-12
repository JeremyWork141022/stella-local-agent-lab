# 03 — Memory + Session Layer

## What is the Memory + Session Layer?
This layer provides continuity and retrieval across runs.

It is responsible for:
1. Session identity and transcript persistence
2. Short-term run context loading
3. Long-term memory retrieval
4. Context compaction/summarization
5. Memory writeback policies (what to store, what not to store)
6. Replay-safe context building for orchestration

In simple terms: this is the agent’s **working memory + long-term memory system**.

---

## Why this step follows Tool Runtime
- Before memory, the agent can execute but behaves statelessly.
- With memory/session, the agent can reason with continuity and avoid repeated work.

This ordering also prevents premature complexity while core execution safety is still stabilizing.

---

## OpenClaw source code references for this step
Primary references:
1. `src/commands/agent/session-store.ts`
2. `src/commands/agent/session.ts`
3. `src/config/sessions/store.ts`
4. `src/config/sessions/transcript.ts`
5. `src/agents/memory-search.ts`
6. `src/agents/tools/memory-tool.ts`
7. `src/agents/compaction.ts`
8. `src/agents/pi-embedded-runner/history.ts`
9. `src/agents/pi-embedded-runner/compact.ts`
10. `src/memory/manager.ts`

Supplemental:
- `src/agents/session-tool-result-guard.ts`
- `src/infra/session-cost-usage.ts`

---

## FredAI adaptation goals
Required behavior:
1. Resolve/create `sessionId` deterministically from gateway input.
2. Load recent transcript turns under configurable limits.
3. Retrieve relevant memory snippets for current request.
4. Build model-ready context window with truncation/compaction.
5. Persist new user/assistant/tool events after each run.
6. Optionally summarize older turns when threshold exceeded.
7. Maintain safe boundaries between users/tenants.

---

## Proposed memory architecture (phase-1)

### A) Session Store
- Per-session transcript JSONL
- Run metadata (createdAt, updatedAt, model, token/cost if available)
- Last summary snapshot

### B) Local Memory Files
- `MEMORY.md` (curated long-term)
- `memory/YYYY-MM-DD.md` (daily logs)
- optional `memory/index.json` (lightweight index)

### C) Retrieval Pipeline
1. Query generation from user turn
2. Candidate fetch from memory files/transcripts
3. Ranking/scoring
4. Top-K snippet packing
5. Context budget fit

---

## Step 4 implementation scope
Phase-1 should include:
1. Session creation/loading
2. Transcript persistence (user/assistant/tool events)
3. Basic memory search over markdown files
4. Top-K injection into context with source references
5. Simple compaction strategy when context grows too large

Out of scope for this step:
- distributed vector DB
- enterprise cross-project shared memory service
- semantic embedding refresh automation (can come later)

---

## Data contracts

### SessionEvent
```json
{
  "sessionId": "string",
  "runId": "string",
  "role": "user|assistant|tool",
  "content": "string|object",
  "timestamp": "ISO-8601",
  "meta": {}
}
```

### MemorySnippet
```json
{
  "path": "memory/2026-03-10.md",
  "lineStart": 12,
  "lineEnd": 24,
  "score": 0.82,
  "text": "..."
}
```

### ContextBuildResult
```json
{
  "messages": [],
  "memorySnippets": [],
  "compacted": true,
  "droppedTurns": 6,
  "tokenEstimate": 3200
}
```

---

## Compaction policy (minimum viable)
1. Keep system prompt + current user turn always.
2. Keep latest N turns raw.
3. Older turns summarized into compact notes.
4. Preserve unresolved tasks/commitments verbatim.
5. Preserve latest tool-result conclusions; truncate raw payload bodies.

---

## Privacy and boundary rules
1. Session data scoped by user/channel identity.
2. No cross-user memory retrieval by default.
3. Sensitive strings redacted before long-term write when applicable.
4. Memory write requires explicit policy for external/private data.

---

## Deliverable for Step 4
A memory/session subsystem that can:
- persist and replay session context,
- retrieve relevant memory snippets,
- compact history when needed,
- provide stable context payloads to orchestration.

---

## Step 4 acceptance tests
1. New session run -> session files created.
2. Existing session run -> prior turns loaded.
3. Memory search returns relevant snippets with source path/lines.
4. Large history triggers compaction with bounded context size.
5. Cross-user session read attempt -> denied.
6. Crash/restart -> session continuity maintained.
