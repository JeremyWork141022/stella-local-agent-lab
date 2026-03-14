import http from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { fetchHistory } from "../gateway-layer/chat-gateway-service.js";
import { orchestrateChatSync } from "../orchestration-layer/run-orchestrator.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const publicDir = join(__dirname, "public");

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  return raw ? JSON.parse(raw) : {};
}

function createServer(options = {}) {
  const gatewayAuth = {
    url: options.gatewayUrl || process.env.OPENCLAW_GATEWAY_URL,
    token: options.gatewayToken || process.env.OPENCLAW_GATEWAY_TOKEN,
    password: options.gatewayPassword || process.env.OPENCLAW_GATEWAY_PASSWORD,
  };

  return http.createServer(async (req, res) => {
    try {
      if (req.method === "GET" && req.url === "/") {
        const html = await readFile(join(publicDir, "index.html"), "utf8");
        res.statusCode = 200;
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(html);
        return;
      }

      if (req.method === "POST" && req.url === "/api/chat/send") {
        const body = await readJsonBody(req);
        const sessionKey = body.sessionKey || "fred:web";
        const message = String(body.message || "").trim();
        if (!message) {
          sendJson(res, 400, { error: "message required" });
          return;
        }
        const result = orchestrateChatSync(
          {
            sessionKey,
            message,
            channelSource: "web",
            userRequestedNewSession: Boolean(body.newSession),
            senderIdentity: body.senderIdentity,
            requestNature: body.requestNature,
            thinking: body.thinking,
            deliver: Boolean(body.deliver),
            timeoutMs: typeof body.timeoutMs === "number" ? body.timeoutMs : undefined,
          },
          gatewayAuth,
          { workspaceDir: process.cwd() },
        );
        sendJson(res, 200, result);
        return;
      }

      if (req.method === "POST" && req.url === "/api/chat/history") {
        const body = await readJsonBody(req);
        const sessionKey = body.sessionKey || "fred:web";
        const limit = Number.isFinite(body.limit) ? body.limit : 30;
        const result = await fetchHistory({ sessionKey, limit }, gatewayAuth);
        sendJson(res, 200, result);
        return;
      }

      sendJson(res, 404, { error: "not found" });
    } catch (err) {
      sendJson(res, 500, { error: err instanceof Error ? err.message : String(err) });
    }
  });
}

async function start() {
  const port = Number(process.env.PORT || 4310);
  const server = createServer();
  server.listen(port, () => {
    console.log(`fred-web listening at http://127.0.0.1:${port}`);
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  start();
}

export { createServer };
