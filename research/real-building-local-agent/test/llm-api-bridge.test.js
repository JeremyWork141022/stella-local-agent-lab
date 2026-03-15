import test from "node:test";
import assert from "node:assert/strict";
import { buildLlmApiRequestFromOrchestration } from "../src/gateway-layer/llm-api-bridge.js";

test("buildLlmApiRequestFromOrchestration composes system+transcript+user", () => {
  const req = buildLlmApiRequestFromOrchestration({
    runEnvelope: { sessionKey: "fred:main" },
    contextPackage: {
      systemPromptSections: {
        identity: "You are Fred",
        policy: "Be concise",
        memory: "Source: MEMORY.md\\nlikes concise answers",
      },
      transcript: [{ role: "assistant", content: "previous" }],
      userPrompt: "hello",
      availableTools: [{ name: "read", category: "filesystem" }],
    },
  });

  assert.equal(req.messages[0].role, "system");
  assert.equal(req.messages.at(-1).role, "user");
  assert.equal(req.messages.at(-1).content, "hello");
  assert.ok(Array.isArray(req.tools));
  assert.equal(req.user, "fred:main");
});
