import test from "node:test";
import assert from "node:assert/strict";
import {
  sanitizeMessageInput,
  resolveSessionIdAndKey,
  createNormalizedRunEnvelope,
} from "../src/gateway-layer/run-envelope.js";

test("sanitizeMessageInput strips control chars and keeps text", () => {
  const res = sanitizeMessageInput("Hello\u0007 Fred");
  assert.equal(res.ok, true);
  assert.equal(res.message, "Hello Fred");
});

test("resolveSessionIdAndKey respects explicit new-session policy", () => {
  const res = resolveSessionIdAndKey({ sessionKey: "fred:main", userRequestedNewSession: true });
  assert.ok(res.sessionKey.startsWith("fred:main:new:"));
  assert.ok(typeof res.sessionId === "string");
});

test("createNormalizedRunEnvelope builds required envelope fields", () => {
  const res = createNormalizedRunEnvelope({
    sessionKey: "fred:main",
    message: "Build gateway layer",
    channelSource: "cli",
  });
  assert.equal(res.ok, true);
  assert.equal(res.envelope.sessionKey, "fred:main");
  assert.equal(res.envelope.promptText, "Build gateway layer");
  assert.equal(res.envelope.channelSource, "cli");
  assert.ok(res.envelope.requestId);
  assert.ok(res.envelope.runId);
});

test("createNormalizedRunEnvelope rejects empty message", () => {
  const res = createNormalizedRunEnvelope({ sessionKey: "fred:main", message: "   " });
  assert.equal(res.ok, false);
});
