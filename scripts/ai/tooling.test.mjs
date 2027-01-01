import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import os from "node:os";
import { checkReferences, checkProject } from "./check-docs.mjs";
import { syncSkills } from "./sync-docs.mjs";
import { usageCounts, makeRecord, compareUsage, readCodexUsage } from "./usage.mjs";

test("all project documentation references and skill copies are valid", () => {
  const result = checkProject();
  assert.deepEqual(result.errors, []);
  assert.ok(result.checked > 0);
  assert.ok(result.skills >= 6);
});

test("skill sync copies canonical Molife skills into the Claude mirror", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "molife-sync-"));
  try {
    mkdirSync(path.join(root, ".agents/skills/molife-demo"), { recursive: true });
    mkdirSync(path.join(root, ".claude/skills/molife-demo"), { recursive: true });
    writeFileSync(path.join(root, ".agents/skills/molife-demo/SKILL.md"), "canonical skill\n");
    writeFileSync(path.join(root, ".claude/skills/molife-demo/SKILL.md"), "stale skill\n");
    const result = syncSkills(root);
    assert.deepEqual(result.updated, ["molife-demo"]);
    assert.equal(readFileSync(path.join(root, ".claude/skills/molife-demo/SKILL.md"), "utf8"), "canonical skill\n");
    assert.deepEqual(syncSkills(root).updated, []);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("reference checker detects missing and escaping paths; ignores URLs and generated paths", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "molife-docs-"));
  try {
    mkdirSync(path.join(root, "src"));
    writeFileSync(path.join(root, "src/exists.ts"), "");
    const result = checkReferences("`src/exists.ts`\n`src/missing.ts`\n[escape](../outside.md)\n[external](https://example.org)\n`src/generated/prisma`\n`src/src`", path.join(root, "guide.md"), root);
    assert.equal(result.checked, 3);
    assert.equal(result.errors.length, 2);
    assert.match(result.errors[0], /src\/missing.ts/);
    assert.match(result.errors[1], /outside.md/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("actual token counters and comparable successful runs", () => {
  const make = (run, counts) => makeRecord({ run, task: "test-task", model: "model-1", outcome: "passed", source: "manual", counts });
  const baseline = make("before", usageCounts(10000, 2000, 1000, 500));
  const candidate = make("after", usageCounts(5000, 1000, 1000));
  assert.equal(baseline.freshInputTokens, 7500);
  assert.equal(compareUsage(baseline, candidate).totalTokens.reductionPercent, 45.45);
  assert.throws(() => usageCounts(100, 101, 1), /Invalid token totals/);
  assert.throws(() => usageCounts("", 0, 1));
  assert.throws(() => compareUsage(baseline, { ...candidate, model: "different" }), /same task and model/);
  assert.throws(() => compareUsage(baseline, { ...candidate, outcome: "partial" }), /successfully completed/);
  assert.throws(() => makeRecord({ ...baseline, counts: baseline, run: "../prompt" }), /identifier/);
});

test("Codex cumulative snapshots are read once, without preserving messages", async () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "molife-usage-"));
  try {
    const file = path.join(root, "export.jsonl");
    const entry = (input_tokens, cached_input_tokens, output_tokens) => ({ type: "event_msg", payload: { type: "token_count", info: { total_token_usage: { input_tokens, cached_input_tokens, output_tokens } } } });
    writeFileSync(file, [entry(10, 2, 3), { type: "message", text: "do not save this" }, entry(100, 40, 20)].map(JSON.stringify).join("\n"));
    const counts = await readCodexUsage(file);
    assert.deepEqual(counts, usageCounts(100, 40, 20));
    assert.equal(counts.totalTokens, 120);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
