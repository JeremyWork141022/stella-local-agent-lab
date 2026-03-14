# Gateway Layer Build Log (Layer 2)

Date: 2026-03-14
Project: `research/real-building-local-agent`

## Goal
Implement a dedicated gateway layer (between interface and Gateway RPC calls) that mirrors OpenClaw behavior patterns:
- message sanitization before send
- explicit session id/key resolution policy hook
- normalized run envelope creation
- clear mapping from local envelope -> `chat.send` / `chat.history`

## OpenClaw references reviewed
- `src/gateway/server-session-key.ts`
- `src/gateway/server-methods/chat.ts`
- `src/routing/session-key.ts`
- `src/gateway/protocol/schema/logs-chat.ts`

## What was implemented

### 1) `src/gateway-layer/run-envelope.js`
Functions:
- `sanitizeMessageInput(input)`
  - strips control characters
  - rejects null-byte/empty content
- `resolveSessionIdAndKey(params)`
  - base session key resolution
  - supports policy flags:
    - user-requested new session
    - sender identity based routing
    - request nature based routing
- `createNormalizedRunEnvelope(params)`
  - creates gateway-layer envelope with:
    - requestId, runId
    - sessionId, sessionKey
    - promptText
    - channelSource
    - attachmentRefs
    - model/runtime overrides
    - phase-1 assumptions

### 2) `src/gateway-layer/chat-gateway-service.js`
Functions:
- `sendChatSync(input, gatewayOptions)`
- `sendChat(input, gatewayOptions)`
- `fetchHistorySync(input, gatewayOptions)`
- `fetchHistory(input, gatewayOptions)`

Responsibilities:
- call `createNormalizedRunEnvelope`
- map envelope to `chat.send` schema
- execute gateway RPC via `src/lib/gateway-cli.js`
- return structured trace object:
  - runEnvelope
  - gatewayMethod
  - gatewayParams
  - gatewayResult

### 3) CLI migrated to gateway layer
File: `src/cli/fred-cli.js`

Changes:
- replaced direct `callGatewaySync("chat.send"...)` with `sendChatSync(...)`
- replaced direct `chat.history` call with `fetchHistorySync(...)`
- added gateway-layer routing flags:
  - `--new-session`
  - `--sender <id>`
  - `--nature <kind>`

### 4) Web backend migrated to gateway layer
File: `src/web/server.js`

Changes:
- replaced direct `callGateway` usage with:
  - `sendChat(...)`
  - `fetchHistory(...)`
- send endpoint now accepts optional routing fields:
  - `newSession`
  - `senderIdentity`
  - `requestNature`

## Tests added

### `test/gateway-layer.test.js`
Coverage:
1. sanitize message removes control chars
2. new-session policy alters session key route
3. normalized run envelope has required fields
4. empty message is rejected

Existing tests kept:
- `test/gateway-cli.test.js`
- `test/web-server.test.js`

## Notes on similarity to OpenClaw

- Similarity kept at architecture level:
  - session-key routing hook exists before execution
  - input sanitation before run
  - explicit envelope passed downstream
  - `chat.send` and `chat.history` schema-compatible payloads
- This project remains intentionally lighter than core OpenClaw:
  - no full WS runtime or server-side method registry here
  - no full auth/pairing layer in this local module

## How to manually test this layer

1. Start gateway:
```bash
openclaw gateway run
```

2. CLI standard:
```bash
node src/cli/fred-cli.js --session fred:main --message "hello"
```

3. CLI with policy routing:
```bash
node src/cli/fred-cli.js --session fred:main --message "new one" --new-session
node src/cli/fred-cli.js --session fred:main --message "route by sender" --sender jeremy
node src/cli/fred-cli.js --session fred:main --message "route by nature" --nature finance
```

4. Web:
```bash
node src/web/server.js
# open http://127.0.0.1:4310
```

## Next layer handoff
Next recommended layer is orchestration:
- convert gateway-layer output into orchestration run loop input
- add memory pre-load policy before first model pass
- enforce tool-call lifecycle tracking per run envelope
