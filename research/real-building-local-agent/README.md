# Real Building Local Agent

This project is a practical starter for your **real local agent build**, with four implemented layers/components:

1. **Gateway Layer** (run envelope + session routing + payload normalization)
2. **Memory Layer Interfaces** (`memory_search` + `memory_get` local contracts)
3. **Orchestration Layer** (context build + memory + system prompt sections + execution trace)
4. **Tool Availability Policy** (OpenClaw-style runtime-side allow/deny before model tool calls)
5. **CLI interface** (Gateway-native)
6. **Web interface** (HTTP backend + browser UI)

It intentionally follows OpenClaw's current architecture style:
- use `openclaw gateway call ... --json` for RPC paths
- use Gateway OpenAI-compatible endpoint (`/v1/chat/completions`) for orchestration->LLM bridge
- keep sessionKey-based conversation continuity

---

## Project Structure

```text
research/real-building-local-agent/
  package.json
  src/
    lib/gateway-cli.js                     # Low-level Gateway RPC wrapper
    gateway-layer/run-envelope.js          # Gateway-layer normalization + envelope
    gateway-layer/chat-gateway-service.js  # Gateway-layer service for chat/history
    gateway-layer/llm-api-bridge.js        # Full orchestration output -> /v1/chat/completions bridge
    memory-layer/contracts.js              # memory_search/get contract normalization
    memory-layer/memory-search.js          # local memory_search implementation
    memory-layer/memory-get.js             # local memory_get implementation
    memory-layer/index.js                  # memory-layer exports
    orchestration-layer/context-builder.js # Transcript + memory context build
    orchestration-layer/tool-policy.js     # Tool catalog + runtime allow/deny policy
    orchestration-layer/run-orchestrator.js# Orchestration run execution
    cli/fred-cli.js                        # CLI app
    web/server.js                          # Web backend
    web/public/index.html                  # Web UI
  test/
    gateway-cli.test.js
    gateway-layer.test.js
    llm-api-bridge.test.js
    memory-layer.test.js
    orchestration-layer.test.js
    tool-policy.test.js
    web-server.test.js
```

---

## Prerequisites

- OpenClaw installed and configured
- Gateway running:

```bash
openclaw gateway run
```

Optional auth env vars (if needed):

```bash
export OPENCLAW_GATEWAY_URL=ws://127.0.0.1:18789
export OPENCLAW_GATEWAY_TOKEN=...
# or OPENCLAW_GATEWAY_PASSWORD=...
```

---

## How to Use (CLI)

From project root:

```bash
cd research/real-building-local-agent
```

Send a message:

```bash
npm run cli -- --session fred:main --message "Hello Fred"
npm run cli -- --session fred:main --message "New conversation" --new-session
npm run cli -- --session fred:main --message "From sender profile" --sender jeremy --nature planning
```

Fetch history:

```bash
npm run cli -- --session fred:main --history --limit 30
```

---

## How to Use (Web)

Start web server:

```bash
npm run web
```

Open:

```text
http://127.0.0.1:4310
```

Then:
- enter session key (default `fred:web`)
- send message
- load history

---

## Tests

Run tests:

```bash
npm test
```

What tests cover now:
- gateway request payload builder correctness
- web route validation and 404 behavior

---

## How this maps to OpenClaw internals

Reference points in OpenClaw source:
- CLI entry/build: `src/cli/run-main.ts`, `src/cli/program/build-program.ts`
- Gateway methods list: `src/gateway/server-methods-list.ts`
- Chat schemas: `src/gateway/protocol/schema/logs-chat.ts`
- Chat method handlers: `src/gateway/server-methods/chat.ts`
- Gateway HTTP/WS runtime: `src/gateway/server-http.ts`, `src/gateway/server-ws-runtime.ts`

---

## Next steps for your local agent

1. Add your session-routing policy layer into CLI/web request builders
2. Add your memory pipeline endpoint hooks before first model pass
3. Add tool policy profiles by channel/user (phase-2)
4. Replace direct `openclaw` shell calls with embedded RPC client once stable
