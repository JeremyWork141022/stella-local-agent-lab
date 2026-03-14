# Real Building Local Agent

This project is a practical starter for your **real local agent build**, with two interfaces:

1. **CLI interface** (Gateway-native)
2. **Web interface** (HTTP backend + browser UI)

It intentionally follows OpenClaw's current architecture style:
- use `openclaw gateway call ... --json`
- call WebSocket chat methods through Gateway RPC (`chat.send`, `chat.history`)
- keep sessionKey-based conversation continuity

---

## Project Structure

```text
research/real-building-local-agent/
  package.json
  src/
    lib/gateway-cli.js      # Gateway RPC wrapper
    cli/fred-cli.js         # CLI app
    web/server.js           # Web backend
    web/public/index.html   # Web UI
  test/
    gateway-cli.test.js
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
