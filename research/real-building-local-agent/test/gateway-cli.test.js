import test from "node:test";
import assert from "node:assert/strict";
import { buildChatSendParams } from "../src/lib/gateway-cli.js";

test("buildChatSendParams creates required shape", () => {
  const params = buildChatSendParams({
    sessionKey: "fred:test",
    message: "hello",
    deliver: false,
  });

  assert.equal(params.sessionKey, "fred:test");
  assert.equal(params.message, "hello");
  assert.equal(params.deliver, false);
  assert.ok(typeof params.idempotencyKey === "string");
  assert.ok(params.idempotencyKey.length > 10);
});

test("buildChatSendParams includes optional values only when provided", () => {
  const withOpts = buildChatSendParams({
    sessionKey: "fred:test",
    message: "hello",
    thinking: "medium",
    timeoutMs: 12000,
    deliver: true,
  });
  assert.equal(withOpts.thinking, "medium");
  assert.equal(withOpts.timeoutMs, 12000);
  assert.equal(withOpts.deliver, true);

  const minimal = buildChatSendParams({
    sessionKey: "fred:test",
    message: "hello",
  });
  assert.equal("thinking" in minimal, false);
  assert.equal("timeoutMs" in minimal, false);
});
