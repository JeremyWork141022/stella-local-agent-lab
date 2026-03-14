import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "../src/web/server.js";

function requestJson(server, method, route, body) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const data = body ? JSON.stringify(body) : "";
    const req = fetch(`http://127.0.0.1:${addr.port}${route}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: data || undefined,
    });
    req.then(async (res) => {
      const json = await res.json().catch(() => ({}));
      resolve({ status: res.status, json });
    }).catch(reject);
  });
}

test("web server validates missing message", async () => {
  const server = createServer();
  await new Promise((r) => server.listen(0, r));
  try {
    const res = await requestJson(server, "POST", "/api/chat/send", { sessionKey: "fred:web" });
    assert.equal(res.status, 400);
    assert.equal(res.json.error, "message required");
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test("web server returns 404 for unknown route", async () => {
  const server = createServer();
  await new Promise((r) => server.listen(0, r));
  try {
    const res = await requestJson(server, "POST", "/api/unknown", {});
    assert.equal(res.status, 404);
    assert.equal(res.json.error, "not found");
  } finally {
    await new Promise((r) => server.close(r));
  }
});
