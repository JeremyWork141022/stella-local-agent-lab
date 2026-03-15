# Memory + Orchestration Flow Notes (Code-Accurate)

This document maps the flowchart directly to current project code under:
`research/real-building-local-agent`

## Source files reflected
- `src/gateway-layer/run-envelope.js`
- `src/gateway-layer/chat-gateway-service.js`
- `src/orchestration-layer/context-builder.js`
- `src/orchestration-layer/tool-policy.js`
- `src/orchestration-layer/run-orchestrator.js`

## Exact behavior reflected

1. Input enters `orchestrateChatSync(input, gatewayOptions, opts)`.
2. `createNormalizedRunEnvelope(input)`:
   - sanitizes message
   - resolves session key policy
   - returns normalized envelope fields
3. If envelope invalid -> throw.
4. `fetchHistorySync({sessionKey, limit})` called with `limit = 30` default.
5. `normalizeHistoryMessages(..., maxTurns=10)` keeps recent turns.
6. Memory context path:
   - load candidates from `MEMORY.md` + `memory/*.md`
   - lexical scoring (`scoreSnippet`)
   - top-K selection (`maxSnippets=4`, `maxCharsPerSnippet=500` defaults)
7. Compose prompt sections:
   - identity
   - policy
   - memory string formatted with `Source: <path>` blocks
8. Tool availability policy:
   - get default tool catalog
   - resolve allowed tools (default `allowAllTools=true`, optional deny/request filters)
9. Build `contextPackage` with transcript/memory/system/tools/userPrompt.
10. Execute send via gateway layer (`sendChatSync` -> `chat.send`).
11. Return orchestration trace output object.

## Note on memory retrieval type
Current memory retrieval in this layer is lexical scoring over local files, not embedding/vector DB retrieval.
