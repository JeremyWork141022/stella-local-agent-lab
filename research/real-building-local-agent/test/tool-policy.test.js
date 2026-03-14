import test from "node:test";
import assert from "node:assert/strict";
import { getDefaultToolCatalog, resolveAvailableTools } from "../src/orchestration-layer/tool-policy.js";

test("default catalog is non-empty", () => {
  const catalog = getDefaultToolCatalog();
  assert.ok(Array.isArray(catalog));
  assert.ok(catalog.length > 0);
});

test("resolveAvailableTools can deny selected tools", () => {
  const result = resolveAvailableTools({ denyTools: ["exec"] });
  const names = result.availableTools.map((t) => t.name);
  assert.equal(names.includes("exec"), false);
});
