import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { localMemorySearch } from "../src/memory-layer/memory-search.js";
import { localMemoryGet } from "../src/memory-layer/memory-get.js";

function makeWorkspace() {
  const root = mkdtempSync(join(tmpdir(), "local-agent-mem-"));
  mkdirSync(join(root, "memory"), { recursive: true });
  writeFileSync(join(root, "MEMORY.md"), "Fred mission and gateway routing notes\n");
  writeFileSync(join(root, "memory", "2026-03-14.md"), "Today we built orchestration memory context\n");
  return root;
}

test("localMemorySearch returns ranked results with path/lines/snippet", () => {
  const ws = makeWorkspace();
  const res = localMemorySearch({ query: "gateway routing", maxResults: 3 }, { workspaceDir: ws });
  assert.ok(Array.isArray(res.results));
  assert.ok(res.results.length >= 1);
  assert.ok(res.results[0].path);
  assert.ok(typeof res.results[0].from === "number");
});

test("localMemoryGet returns bounded line range", () => {
  const ws = makeWorkspace();
  const out = localMemoryGet({ path: "MEMORY.md", from: 1, lines: 5 }, { workspaceDir: ws });
  assert.equal(out.path, "MEMORY.md");
  assert.equal(out.from, 1);
  assert.ok(out.text.includes("Fred mission"));
});

test("localMemoryGet blocks unsafe path", () => {
  const ws = makeWorkspace();
  assert.throws(() => {
    localMemoryGet({ path: "../secret.txt", from: 1, lines: 5 }, { workspaceDir: ws });
  });
});
