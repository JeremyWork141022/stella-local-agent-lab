# Orchestration Layer Build Log (Layer 3)

Date: 2026-03-14
Project: `research/real-building-local-agent`

## Goal
Add an explicit orchestration layer, as close as practical to OpenClaw patterns:
- receive normalized run envelope from gateway layer
- prepare context (transcript + memory snippets)
- compose system prompt sections
- execute run via gateway send
- return full run trace for debugging/audit

## OpenClaw references reviewed
- `src/gateway/server-methods/chat.ts` (chat flow + transcript handling)
- `src/gateway/server-session-key.ts` (session context resolution)
- `src/routing/session-key.ts` (session key normalization style)
- `src/gateway/protocol/schema/logs-chat.ts` (chat schema constraints)

## Files added

> Update: Added explicit tool availability policy module to mimic OpenClaw's runtime-side tool allow/deny stage before model tool calls.

1. `src/orchestration-layer/context-builder.js`
   - `scoreSnippet(query, snippet)`
   - `loadMemoryCandidates(workspaceDir)`
   - `buildMemoryContext({ query, workspaceDir, ... })`
   - `normalizeHistoryMessages(historyResult, maxTurns)`
   - `composeSystemPromptSections({ baseIdentity, policyText, memorySnippets })`

2. `src/orchestration-layer/run-orchestrator.js`
   - `orchestrateChatSync(input, gatewayOptions, opts)`

3. `test/orchestration-layer.test.js`
   - context scoring
   - transcript normalization
   - system prompt composition

## Key orchestration flow implemented

1. Build normalized run envelope
2. Fetch transcript history from gateway (`chat.history`)
3. Normalize transcript turns for context budget
4. Build memory snippet context from local workspace memory files
5. Compose system prompt sections:
   - identity
   - policy
   - memory
6. Execute gateway send (`chat.send`) with trace
7. Return orchestration-level output object:
   - `runEnvelope`
   - `contextPackage`
   - `executionPlan`
   - `gateway` result bundle

## Integration changes

### CLI
- `src/cli/fred-cli.js` now uses `orchestrateChatSync(...)` for message send path
- History path still uses gateway-layer fetch function

### Web backend
- `src/web/server.js` send endpoint now routes through orchestration layer
- History endpoint remains direct gateway-layer fetch

## Why this is close to OpenClaw style

- Explicit pre-run context preparation before execution
- Session and envelope first, execution second
- Transcript-first continuity path
- Memory injection is bounded and traceable
- Structured return objects for inspection/debug

## Test status

Command run:
```bash
npm test
```

Result after orchestration layer addition:
- all tests pass (gateway + web + orchestration suites)

## Current limitations (known)

- Orchestration currently executes single-phase `chat.send`; no separate tool-loop simulation in this local layer.
- Memory retrieval is lexical scoring over local files (lightweight), not full embedding RAG backend.
- System prompt sections are assembled as trace/context package now; actual final prompt serialization is delegated to downstream runtime behavior.

## Next layer recommendations

1. Add explicit planning node (`plan -> execute -> reflect`) in orchestrator
2. Add optional multi-turn retry/backoff behavior
3. Add tool invocation loop contract in orchestrator trace
4. Upgrade memory retrieval to embedding-backed ranking if needed
