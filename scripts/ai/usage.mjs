import { createReadStream, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import path from "node:path";
import { parseArgs } from "node:util";
import { fileURLToPath } from "node:url";

const directory = fileURLToPath(new URL("../../.ai-metrics/", import.meta.url));

function count(value, field) {
  if (typeof value !== "number" && (typeof value !== "string" || !/^\d+$/.test(value))) throw new Error(`${field} must be a nonnegative integer.`);
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < 0) throw new Error(`${field} must be a nonnegative safe integer.`);
  return n;
}

export function usageCounts(input, cached, output, cacheWrite = 0) {
  const inputTokens = count(input, "input");
  const cachedInputTokens = count(cached, "cached");
  const cacheWriteTokens = count(cacheWrite, "cache-write");
  const outputTokens = count(output, "output");
  const totalTokens = inputTokens + outputTokens;
  if (cachedInputTokens + cacheWriteTokens > inputTokens || !Number.isSafeInteger(totalTokens)) throw new Error("Invalid token totals; input must include cached reads/writes, and output includes reasoning if reported.");
  return { inputTokens, cachedInputTokens, cacheWriteTokens, freshInputTokens: inputTokens - cachedInputTokens - cacheWriteTokens, outputTokens, totalTokens };
}

// Codex session event totals are cumulative, not per-turn. Use the last total
// from one complete, explicitly selected task session, never sum snapshots.
export async function readCodexUsage(file) {
  const lines = createInterface({ input: createReadStream(file), crlfDelay: Infinity });
  let latest;
  for await (const line of lines) {
    if (!line.trim()) continue;
    let event;
    try { event = JSON.parse(line); } catch { throw new Error("Invalid JSONL in selected usage export."); }
    const usage = event.type === "event_msg" && event.payload?.type === "token_count"
      ? event.payload.info?.total_token_usage : undefined;
    if (usage) latest = usage;
  }
  if (!latest) throw new Error("No cumulative Codex token_count event found; use manual counters instead.");
  return usageCounts(latest.input_tokens, latest.cached_input_tokens ?? 0, latest.output_tokens);
}

function identifier(value, field) {
  if (typeof value !== "string" || !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,89}$/.test(value) || value === "." || value === "..") throw new Error(`${field} must be a short identifier, not a path or prompt.`);
  return value;
}
export function makeRecord({ run, task, model, outcome, source, counts }) {
  if (!["passed", "failed", "partial"].includes(outcome)) throw new Error("outcome must be passed, failed or partial");
  if (!["manual", "codex-jsonl"].includes(source)) throw new Error("Unknown usage source");
  return { version: 1, run: identifier(run, "run"), task: identifier(task, "task"), model: identifier(model, "model"), outcome, source, ...usageCounts(counts.inputTokens, counts.cachedInputTokens, counts.outputTokens, counts.cacheWriteTokens ?? 0) };
}

export function compareUsage(baseline, candidate) {
  const first = makeRecord({ ...baseline, counts: baseline });
  const second = makeRecord({ ...candidate, counts: candidate });
  if (first.task !== second.task || first.model !== second.model) throw new Error("Compare the same task and model; different configurations are not directly comparable.");
  if (first.outcome !== "passed" || second.outcome !== "passed") throw new Error("Compare two successfully completed tasks only.");
  const fields = ["inputTokens", "cachedInputTokens", "cacheWriteTokens", "freshInputTokens", "outputTokens", "totalTokens"];
  return Object.fromEntries(fields.map(field => {
    const before = first[field], after = second[field];
    const reduction = before > 0 ? Math.round((before - after) / before * 10000) / 100 : null;
    return [field, { baseline: before, candidate: after, reductionPercent: reduction }];
  }));
}

const help = `Record actual provider-reported usage; no estimator, network, prompt storage or automatic log search.
  npm run ai:usage -- record --run before --task report-filter --model model-id --input 10000 --cached 2000 --output 1000 --outcome passed
  npm run ai:usage -- record --run after --task report-filter --model model-id --codex-log ./export.jsonl --outcome passed
  npm run ai:usage -- compare --baseline before --candidate after
Input includes cache tokens. For Anthropic counters, add fresh input + cache read + cache creation and pass --cached and --cache-write separately.
Use the same model/task/settings and equivalent successful result. Codex log must contain a single complete task session. Values shown above are examples, not measured project usage.`;

async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (!command || command === "--help") { console.log(help); return; }
  const { values } = parseArgs({ args, options: {
    run: { type: "string" }, task: { type: "string" }, model: { type: "string" }, outcome: { type: "string" },
    input: { type: "string" }, cached: { type: "string" }, output: { type: "string" }, "cache-write": { type: "string" },
    "codex-log": { type: "string" }, baseline: { type: "string" }, candidate: { type: "string" },
  }, strict: true });
  const filename = run => path.join(directory, identifier(run, "run") + ".json");
  if (command === "record") {
    const allowed = new Set(["run", "task", "model", "outcome", "input", "cached", "output", "cache-write", "codex-log"]);
    if (Object.keys(values).some(key => !allowed.has(key))) throw new Error("Unexpected record option.");
    if (values["codex-log"] && ["input", "cached", "output", "cache-write"].some(key => values[key] !== undefined)) throw new Error("Use either manual counts or codex-log, not both.");
    const counts = values["codex-log"] ? await readCodexUsage(values["codex-log"]) : usageCounts(values.input, values.cached ?? 0, values.output, values["cache-write"] ?? 0);
    const record = makeRecord({ ...values, counts, source: values["codex-log"] ? "codex-jsonl" : "manual" });
    mkdirSync(directory, { recursive: true });
    writeFileSync(filename(record.run), JSON.stringify(record, null, 2) + "\n", { flag: "wx" });
    console.log(JSON.stringify(record, null, 2));
  } else if (command === "compare") {
    if (Object.keys(values).some(key => key !== "baseline" && key !== "candidate")) throw new Error("Unexpected compare option.");
    const load = run => JSON.parse(readFileSync(filename(run), "utf8"));
    console.table(compareUsage(load(values.baseline), load(values.candidate)));
  } else throw new Error("Unknown command. Use --help.");
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
