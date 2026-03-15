# Orchestration -> Gateway -> LLM API Bridge Build Log

Date: 2026-03-14
Project: `research/real-building-local-agent`

## User requirement
Make gateway layer accept the **full orchestration output** and send a correct request to LLM API.

## What changed

### 1) Added gateway LLM API bridge
File:
- `src/gateway-layer/llm-api-bridge.js`

Implemented:
- `buildLlmApiRequestFromOrchestration(orchestrated)`
  - composes request for `/v1/chat/completions`
  - includes:
    - system message from orchestration `systemPromptSections`
    - transcript messages
    - current user prompt
    - tool list (function schemas from available tool names)
    - user session key
- `sendLlmApiRequestSync(orchestrated, gatewayOptions)`
  - sends POST to Gateway OpenAI-compatible endpoint via curl
  - supports bearer token
  - parses JSON response

### 2) Orchestration now uses bridge output path
File:
- `src/orchestration-layer/run-orchestrator.js`

Changed execution stage from:
- gateway RPC `chat.send` with minimal payload

to:
- `sendLlmApiRequestSync({ runEnvelope, contextPackage }, gatewayOptions)`

This means full orchestration output now drives the LLM request body.

### 3) Added tests
File:
- `test/llm-api-bridge.test.js`

Covers:
- request composition includes system/transcript/user
- tools present in request when available
- session key mapped to user field

## OpenClaw alignment notes

Referenced OpenClaw gateway HTTP handlers:
- `src/gateway/openai-http.ts`
- `src/gateway/openresponses-http.ts`

Bridge uses OpenAI-compatible endpoint shape expected by OpenClaw gateway:
- POST `/v1/chat/completions`
- `{ model, stream, messages, tools?, user? }`

## Operational note

You can set gateway HTTP base via:
- `gatewayOptions.httpBaseUrl`
- or env `OPENCLAW_GATEWAY_HTTP`
- default: `http://127.0.0.1:18789`
