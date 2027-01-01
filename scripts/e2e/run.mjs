import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import pg from "pg";
import { runApiScenarios } from "./scenarios.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const work = path.join(root, ".test-work");
const nativeUrl = "postgresql://molife_test:molife_test_only@127.0.0.1:55432/molife_test?sslmode=disable&connect_timeout=5";
const args = process.argv.slice(2);
if (args.some(arg => !["--postgres", "--browser"].includes(arg))) {
  console.error("Usage: npm run test:e2e -- [--postgres] [--browser]. Arbitrary URLs are not accepted.");
  process.exit(1);
}
const native = args.includes("--postgres");
const browser = args.includes("--browser");
const nonce = randomBytes(16).toString("hex");
const runId = randomBytes(8).toString("hex");
const adminEmail = `admin-${runId}@example.invalid`;
const adminPassword = "E2E-only-admin-" + randomBytes(16).toString("hex");
const processes = new Set();
let db, socket, staging, app, cleanupPromise;

function launch(script, params, env) {
  const child = spawn(process.execPath, [script, ...params], { cwd: staging, env, stdio: "inherit", windowsHide: true });
  processes.add(child);
  child.once("exit", () => processes.delete(child));
  child.once("error", () => processes.delete(child));
  return child;
}
async function waitChild(child, label, timeout = 180_000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { child.kill(); reject(new Error(`${label} timed out`)); }, timeout);
    child.once("error", error => { clearTimeout(timer); reject(error); });
    child.once("exit", code => { clearTimeout(timer); if (code === 0) resolve(); else reject(new Error(`${label} exited with code ${code}`)); });
  });
}
async function stop(child) {
  if (!child || child.exitCode !== null || child.signalCode !== null) return;
  await new Promise(resolve => {
    const timer = setTimeout(() => { child.kill("SIGKILL"); resolve(); }, 5000);
    child.once("exit", () => { clearTimeout(timer); resolve(); });
    child.kill();
  });
}
function stageProject() {
  mkdirSync(work, { recursive: true });
  staging = mkdtempSync(path.join(work, "e2e-"));
  // Copy only the known project files. No .env, .git, existing .next, or user data.
  for (const name of ["src", "public", "prisma", "next.config.ts", "prisma7.config.ts", "tsconfig.json", "package.json", "package-lock.json", "next-env.d.ts"]) {
    const source = path.join(root, name);
    if (!existsSync(source)) continue;
    cpSync(source, path.join(staging, name), { recursive: true, filter: file => !file.startsWith(path.join(root, "src", "generated")) });
  }
  mkdirSync(path.join(staging, "scripts"));
  cpSync(path.join(root, "scripts/create-admin.mjs"), path.join(staging, "scripts/create-admin.mjs"));
  symlinkSync(path.join(root, "node_modules"), path.join(staging, "node_modules"), "junction");
  const file = path.join(staging, "next.config.ts");
  const current = readFileSync(file, "utf8");
  const marker = "export default nextConfig;";
  if (!current.includes(marker)) throw new Error("Next config changed; update the staging adapter before running E2E.");
  // Adapt the disposable config only: resolve linked node_modules and identify
  // our server so tests cannot accidentally hit an unrelated local app.
  writeFileSync(file, current.replace(marker, `nextConfig.turbopack = { ...nextConfig.turbopack, root: ${JSON.stringify(root)} };
const previousHeaders = nextConfig.headers;
nextConfig.headers = async () => [...(await previousHeaders?.() ?? []), { source: "/:path*", headers: [{ key: "X-Molife-Test-Run", value: ${JSON.stringify(nonce)} }] }];
${marker}`));
  mkdirSync(path.join(staging, "tmp"));
}
function childEnv(url) {
  // Deliberately inherit only OS essentials. Never inherit deploy/database/API
  // secrets or load the developer's .env files in this staging tree.
  const env = {};
  for (const key of ["PATH", "Path", "PATHEXT", "SystemRoot", "WINDIR", "ComSpec", "HOME", "USERPROFILE", "APPDATA", "LOCALAPPDATA", "LANG", "LC_ALL", "LD_LIBRARY_PATH", "CI"]) {
    if (process.env[key] !== undefined) env[key] = process.env[key];
  }
  const tmp = path.join(staging, "tmp");
  return { ...env, TMPDIR: tmp, TEMP: tmp, TMP: tmp, DATABASE_URL: url, DATABASE_URL_POOLED: url,
    SESSION_SECRET: randomBytes(32).toString("hex"), CRON_SECRET: randomBytes(32).toString("hex"),
    NEXT_TELEMETRY_DISABLED: "1", FINNHUB_API_KEY: "", NEXT_PUBLIC_VAPID_PUBLIC_KEY: "", VAPID_PRIVATE_KEY: "", VAPID_PUBLIC_KEY: "",
  };
}
async function database() {
  if (native) {
    // Fixed loopback coordinates PLUS a database-specific marker installed only
    // by compose.test.yml. No migrations before all checks pass.
    const connection = new pg.Client({ connectionString: nativeUrl, connectionTimeoutMillis: 5000 });
    try {
      await connection.connect();
      const result = await connection.query("SELECT current_database() AS db, current_user AS role, token FROM molife_test_guard.identity");
      const row = result.rows[0];
      if (result.rows.length !== 1 || row.db !== "molife_test" || row.role !== "molife_test" || row.token !== "molife-disposable-test-v1") throw new Error("Test database identity mismatch.");
    } catch { throw new Error("Dedicated test DB not verified. Start compose.test.yml; no migrations were run."); }
    finally { await connection.end().catch(() => {}); }
    return nativeUrl;
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { PGLiteSocketServer } = await import("@electric-sql/pglite-socket");
  db = await PGlite.create();
  socket = new PGLiteSocketServer({ db, host: "127.0.0.1", port: 0, maxConnections: 20 });
  await socket.start();
  const address = socket.getServerConn();
  if (!/^127\.0\.0\.1:\d+$/.test(address)) throw new Error("Embedded database is not loopback.");
  return `postgresql://postgres:postgres@${address}/postgres?sslmode=disable&connect_timeout=5`;
}
async function port() {
  const listener = createServer();
  await new Promise((resolve, reject) => { listener.once("error", reject); listener.listen(0, "127.0.0.1", resolve); });
  const result = listener.address().port;
  await new Promise(resolve => listener.close(resolve));
  return result;
}
async function waitForApp(base) {
  const start = Date.now();
  while (Date.now() - start < 60_000) {
    if (app.exitCode !== null || app.signalCode !== null) throw new Error("Next test server exited.");
    try {
      const response = await fetch(base + "/api/auth/me", { signal: AbortSignal.timeout(1000), redirect: "manual" });
      if (response.headers.get("x-molife-test-run") === nonce && response.status === 401) return;
    } catch { /* wait for the actual local test app */ }
    await delay(300);
  }
  throw new Error("Test server did not become ready.");
}
function cleanup() {
  return cleanupPromise ??= (async () => {
    for (const child of [...processes]) await stop(child);
    if (socket) await socket.stop();
    if (db) await db.close();
    if (staging) rmSync(staging, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  })();
}
for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => {
  cleanup().finally(() => process.exit(130));
});
try {
  stageProject();
  const url = await database();
  console.log(native ? "Using verified dedicated Docker PostgreSQL." : "Using fresh in-memory PostgreSQL (PGlite); no real database connection.");
  const env = childEnv(url);
  const prisma = path.join(staging, "node_modules/prisma/build/index.js");
  const next = path.join(staging, "node_modules/next/dist/bin/next");
  await waitChild(launch(prisma, ["generate"], env), "Prisma generate");
  await waitChild(launch(prisma, ["migrate", "deploy"], env), "Test migrations");
  await waitChild(launch(path.join(staging, "scripts/create-admin.mjs"), [], { ...env, ADMIN_EMAIL: adminEmail, ADMIN_PASSWORD: adminPassword }), "Test admin fixture");
  const appPort = await port();
  const base = `http://localhost:${appPort}`;
  app = launch(next, ["dev", "--hostname", "127.0.0.1", "--port", String(appPort)], env);
  await waitForApp(base);
  const result = await runApiScenarios({ base, nonce, adminEmail, adminPassword, runId });
  let browserCount = 0;
  if (browser) {
    const { runBrowserScenarios } = await import("./browser.mjs");
    browserCount = await runBrowserScenarios({ base, nonce, browserAccount: result.browserAccount, adminEmail, adminPassword });
  }
  console.log(`E2E passed: ${result.passed} API scenarios${browser ? `, ${browserCount} browser scenarios` : " (browser optional)"}.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await cleanup();
}
