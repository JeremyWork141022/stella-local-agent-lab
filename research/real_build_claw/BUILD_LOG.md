# BUILD_LOG — real_build_claw

Date: 2026-03-14

## Task
Regenerate memory + orchestration flowchart to reflect **current code exactly** and place it under:
`research/real_build_claw`

## Artifacts created
- `memory-orchestration-flow.mmd`
- `memory-orchestration-flow.svg`
- `memory-orchestration-notes.md`
- `README.md`

## Code sources used for diagram fidelity
From `research/real-building-local-agent`:
- `src/gateway-layer/run-envelope.js`
- `src/gateway-layer/chat-gateway-service.js`
- `src/orchestration-layer/context-builder.js`
- `src/orchestration-layer/tool-policy.js`
- `src/orchestration-layer/run-orchestrator.js`

## Fidelity details reflected
- Envelope sanitize and session key policy order
- chat.history pull with default limit 30
- transcript reduction default max 10 turns
- memory candidate sources: `MEMORY.md` + `memory/*.md`
- lexical scoring and top-K defaults (4 snippets, 500 chars)
- system prompt sections: identity/policy/memory
- runtime-side tool availability resolution
- final send path via gateway-layer to `chat.send`
- explicit orchestration output trace shape
