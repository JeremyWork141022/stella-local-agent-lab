import test from "node:test";
import assert from "node:assert/strict";
import { scoreSnippet, composeSystemPromptSections, normalizeHistoryMessages } from "../src/orchestration-layer/context-builder.js";

test("scoreSnippet returns higher score for matching query", () => {
  const hi = scoreSnippet("gateway session", "gateway session run envelope");
  const lo = scoreSnippet("gateway session", "weather forecast tomorrow");
  assert.ok(hi > lo);
});

test("normalizeHistoryMessages keeps most recent turns", () => {
  const history = {
    gatewayResult: {
      messages: [
        { role: "user", content: "a" },
        { role: "assistant", content: "b" },
        { role: "user", content: "c" },
      ],
    },
  };
  const out = normalizeHistoryMessages(history, 2);
  assert.equal(out.length, 2);
  assert.equal(out[0].content, "b");
  assert.equal(out[1].content, "c");
});

test("composeSystemPromptSections includes memory source tags", () => {
  const sections = composeSystemPromptSections({
    baseIdentity: "id",
    policyText: "policy",
    memorySnippets: [{ path: "MEMORY.md", snippet: "important note" }],
  });
  assert.equal(sections.identity, "id");
  assert.equal(sections.policy, "policy");
  assert.ok(sections.memory.includes("Source: MEMORY.md"));
});
