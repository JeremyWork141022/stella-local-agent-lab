# Build Log — Real Building Local Agent (CLI + Web)

Date: 2026-03-14
Project path: `research/real-building-local-agent`
Target repo: `JeremyWork141022/stella-local-agent-lab`

---

## 1) Objective

Build an initial, practical local-agent interface layer with:

1. A **CLI interface** for sending chat requests and reading history
2. A **Web interface** (simple browser UI + local HTTP backend)
3. A shared library that stays as close as possible to OpenClaw’s real runtime behavior
4. Basic test coverage and clear usage instructions

Design constraint from user:
- Keep implementation style **similar to OpenClaw original**
- Prefer Gateway-native method usage rather than inventing custom protocols

---

## 2) OpenClaw references used for alignment

The implementation intentionally mirrors OpenClaw’s gateway-first pattern:

- CLI bootstrap pattern
  - `src/cli/run-main.ts`
  - `src/cli/program/build-program.ts`
- Gateway method surface
  - `src/gateway/server-methods-list.ts`
- Chat schemas (for payload compatibility)
  - `src/gateway/protocol/schema/logs-chat.ts`
- Chat method handling behavior
  - `src/gateway/server-methods/chat.ts`
- Control UI behavior and WS/RPC expectations
  - `docs/web/control-ui.md`
  - `docs/web/webchat.md`

Key compatibility choice:
- Use `openclaw gateway call <method> --json --params ...` for transport
- Use WebChat-native methods: `chat.send`, `chat.history`

---

## 3) What was built

### 3.1 Project scaffolding

Created:

```text
research/real-building-local-agent/
  package.json
  README.md
  BUILD_LOG.md
  src/
    lib/gateway-cli.js
    cli/fred-cli.js
    web/server.js
    web/public/index.html
  test/
    gateway-cli.test.js
    web-server.test.js
```

### 3.2 `package.json`

Purpose:
- lightweight scripts for local run/test

Scripts:
- `npm run cli` → executes CLI entry
- `npm run web` → starts web backend
- `npm test` → runs Node built-in test runner

No heavy dependencies intentionally (kept minimal, portable).

### 3.3 Shared gateway wrapper (`src/lib/gateway-cli.js`)

Implemented helpers:

- `buildGatewayArgs(method, params, options)`
- `callGatewaySync(method, params, options)`
- `callGateway(method, params, options)`
- `buildChatSendParams({...})`

Behavior:
- Calls OpenClaw binary via child process
- Enforces JSON output parsing (`--json`)
- Supports auth/url pass-through:
  - `--url`
  - `--token`
  - `--password`
- Throws clear errors on non-zero exit / invalid JSON

OpenClaw compatibility detail:
- `chat.send` includes `idempotencyKey` via `randomUUID()`

### 3.4 CLI app (`src/cli/fred-cli.js`)

Implemented options:

- `--session <key>`
- `--message <text>`
- `--history`
- `--limit <n>`
- `--thinking <mode>`
- `--deliver`
- `--timeout-ms <ms>`
- `--url <ws-url>`
- `--token <token>`
- `--password <password>`
- `--help`

Execution paths:

1. **History mode**
   - calls `chat.history` with `{ sessionKey, limit }`
2. **Send mode**
   - builds compatible send payload
   - calls `chat.send`

Output:
- raw gateway JSON printed in pretty format for debugging/integration use

### 3.5 Web backend (`src/web/server.js`)

Implemented endpoints:

- `GET /` → serves static HTML UI
- `POST /api/chat/send`
  - validates message existence
  - calls `chat.send`
- `POST /api/chat/history`
  - calls `chat.history`

Defaults:
- local port `4310`
- default session key fallback `fred:web`

Gateway auth config source:
- env (`OPENCLAW_GATEWAY_URL`, `OPENCLAW_GATEWAY_TOKEN`, `OPENCLAW_GATEWAY_PASSWORD`)
- optional server options override

### 3.6 Web UI (`src/web/public/index.html`)

Simple browser UI with:
- Session key input
- Message textarea
- Send button
- History button
- JSON response panel

Purpose:
- fast dev UI for manual testing of RPC request/response flow

---

## 4) Tests created

## 4.1 `test/gateway-cli.test.js`

### Test A: required payload shape
Verifies `buildChatSendParams()` includes:
- `sessionKey`
- `message`
- `deliver`
- generated `idempotencyKey`

### Test B: optional fields behavior
Verifies optional fields are:
- present when provided (`thinking`, `timeoutMs`)
- absent when omitted

Why important:
- keeps `chat.send` payload aligned with expected schema

## 4.2 `test/web-server.test.js`

### Test C: validation on send route
`POST /api/chat/send` without message returns:
- status `400`
- body `{ error: "message required" }`

### Test D: unknown route handling
Unknown route returns:
- status `404`
- body `{ error: "not found" }`

Why important:
- ensures basic API contract reliability before integration-level testing

## 4.3 Test result snapshot
Executed with `npm test`:
- 4 tests total
- 4 passed
- 0 failed

---

## 5) How to run (developer workflow)

## 5.1 Start gateway

```bash
openclaw gateway run
```

## 5.2 CLI

```bash
cd research/real-building-local-agent
npm run cli -- --session fred:main --message "Hello Fred"
npm run cli -- --session fred:main --history --limit 30
```

## 5.3 Web

```bash
cd research/real-building-local-agent
npm run web
```

Then open:

```text
http://127.0.0.1:4310
```

## 5.4 Tests

```bash
cd research/real-building-local-agent
npm test
```

---

## 6) Design decisions and rationale

1. **Gateway-first RPC** instead of direct model API
   - keeps consistency with OpenClaw architecture
   - avoids duplicating auth/session/protocol logic

2. **Use `chat.send` + `chat.history`**
   - same method family as OpenClaw WebChat/Control UI

3. **Keep implementation minimal and inspectable**
   - no framework overhead for first phase
   - easier to evolve layer-by-layer

4. **Synchronous CLI path + async web path**
   - CLI ergonomics favor sync one-shot command behavior
   - web backend naturally async

5. **Start with unit/contract tests first**
   - stable payload contract before integration complexity

---

## 7) Current limitations

1. No live streaming token UI yet (non-stream response view)
2. No direct websocket client implementation in this project (uses CLI transport adapter)
3. No multi-user ACL/routing policy layer yet
4. No robust retry policy in web backend yet
5. No integration test that requires a live gateway process (by design in current test suite)

---

## 8) Suggested next build steps

1. Add optional integration tests (gated by env var)
   - real `chat.send` / `chat.history` against running gateway
2. Add stream event path for web UI (`chat` events)
3. Add session routing policy module
4. Add preflight health check endpoint (`gateway health`) in web backend
5. Move from shelling out to `openclaw` into direct WS client when stable

---

## 9) Commit record for this build

Primary implementation commit:
- `aa931db`
- Message: `Create real-building-local-agent project with CLI, web interface, tests, and usage docs`

---

## 10) Operational note

This project is intentionally an **initial implementation layer** that preserves OpenClaw compatibility while giving a clean surface to evolve into a full Local FredAI agent runtime.
