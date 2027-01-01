import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

// Run only against the runner's freshly started, nonce-identified loopback app.
// A cookie jar per fixture makes isolation and revocation assertions explicit.
function session(base, nonce) {
  let cookie = "";
  const request = async (method, pathname, body, status = 200, headers = {}) => {
    const response = await fetch(base + pathname, {
      method, redirect: "manual", signal: AbortSignal.timeout(30_000),
      headers: {
        ...(cookie ? { cookie } : {}), origin: base,
        ...(body !== undefined ? { "content-type": "application/json" } : {}), ...headers,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    assert.equal(response.headers.get("x-molife-test-run"), nonce, "Wrong local app instance");
    assert.equal(response.status, status, `${method} ${pathname}: expected ${status}, got ${response.status}`);
    for (const value of response.headers.getSetCookie()) {
      if (value.startsWith("mm_session=")) cookie = value.split(";")[0];
    }
    return response.json();
  };
  return { request, copyCookie: () => cookie };
}
const password = "Fake-e2e-only-2027!";
const dates = { year: 1405, month: 10, day: 3 };
const reportPath = "/api/reports?period=day&from=1405%2F10%2F03&to=1405%2F10%2F03";

export async function runApiScenarios({ base, nonce, adminEmail, adminPassword, runId }) {
  let passed = 0;
  const scenario = async (name, check) => {
    await check();
    console.log("PASS E2E:", name);
    passed++;
  };
  const anonymous = session(base, nonce), owner = session(base, nonce), other = session(base, nonce), admin = session(base, nonce);
  const email = `owner-${runId}@example.invalid`, otherEmail = `other-${runId}@example.invalid`;
  let ownerId, accountId, txId, operationId, payload;
  await scenario("registration, authenticated identity and protected admin", async () => {
    await anonymous.request("GET", "/api/auth/me", undefined, 401);
    await anonymous.request("GET", "/api/admin", undefined, 401);
    const registered = await owner.request("POST", "/api/auth/register", { name: "E2E owner", email, password });
    ownerId = registered.user.id;
    assert.ok(ownerId);
    await owner.request("POST", "/api/auth/register", { name: "Duplicate", email, password }, 409);
    const me = await owner.request("GET", "/api/auth/me");
    assert.equal(me.user.userId, ownerId);
    await owner.request("GET", "/api/admin", undefined, 403);
    await other.request("POST", "/api/auth/register", { name: "E2E other", email: otherEmail, password });
    await admin.request("POST", "/api/auth/login", { email: adminEmail, password: adminPassword });
    assert.equal((await admin.request("GET", "/api/auth/me")).user.isAdmin, true);
  });
  await scenario("bank account, expense, exact report and user isolation", async () => {
    const bank = await owner.request("POST", "/api/bank-accounts", { bankSlug: "blubank", name: "Test account", balance: "100000", isDefault: true }, 201);
    accountId = bank.account.id;
    assert.equal(bank.account.balance, "100000");
    operationId = randomUUID();
    payload = { type: "expense", category: "daily", name: "Test expense", amount: 25000, accountId, ...dates };
    const created = await owner.request("POST", "/api/transactions", payload, 200, { "X-Molife-Owner": ownerId, "X-Molife-Operation": operationId });
    txId = created.transaction.id;
    assert.equal((await owner.request("GET", "/api/bank-accounts")).accounts[0].balance, "75000");
    const report = await owner.request("GET", reportPath);
    assert.equal(report.transactions.length, 1);
    assert.equal(report.transactions[0].amount, 25000);
    assert.equal((await other.request("GET", "/api/bank-accounts")).accounts.length, 0);
    assert.equal((await other.request("GET", reportPath)).transactions.length, 0);
    await other.request("DELETE", `/api/transactions/${txId}`, undefined, 404);
    await other.request("PATCH", `/api/transactions/${txId}`, { amount: 1 }, 404);
    assert.equal((await owner.request("GET", "/api/bank-accounts")).accounts[0].balance, "75000");
  });
  await scenario("offline replay idempotency and conflict, edit/delete restore balance", async () => {
    const headers = { "X-Molife-Owner": ownerId, "X-Molife-Operation": operationId };
    const repeated = await owner.request("POST", "/api/transactions", payload, 200, headers);
    assert.equal(repeated.transaction.id, txId);
    assert.equal((await owner.request("GET", "/api/transactions")).transactions.length, 1);
    assert.equal((await owner.request("GET", "/api/bank-accounts")).accounts[0].balance, "75000");
    await owner.request("POST", "/api/transactions", { ...payload, amount: 30000 }, 409, headers);
    await owner.request("PATCH", `/api/transactions/${txId}`, { amount: 40000 });
    assert.equal((await owner.request("GET", "/api/bank-accounts")).accounts[0].balance, "60000");
    await owner.request("DELETE", `/api/transactions/${txId}`);
    assert.equal((await owner.request("GET", "/api/bank-accounts")).accounts[0].balance, "100000");
    const afterDelete = await owner.request("POST", "/api/transactions", payload, 200, headers);
    assert.equal(afterDelete.transaction, null);
    assert.equal((await owner.request("GET", "/api/transactions")).transactions.length, 0);
    assert.equal((await owner.request("GET", "/api/bank-accounts")).accounts[0].balance, "100000");
  });
  await scenario("admin edit propagates to public catalog without affecting personal data", async () => {
    const create = { action: "createCategory", scope: "expenseCategory", id: "new", metadata: { fa: "آزمایش " + runId, en: "Test " + runId, icon: "heart", color: "#34d399" } };
    await admin.request("POST", "/api/admin", create, 403, { origin: "https://example.invalid" });
    await owner.request("POST", "/api/admin", create, 403);
    await admin.request("POST", "/api/admin", create);
    const categories = await owner.request("GET", "/api/transaction-categories");
    const entry = categories.global.find(row => row.en === create.metadata.en);
    assert.ok(entry?.id.startsWith("global-"));
    assert.ok(categories.builtIn.expense.includes(entry.id));
    await admin.request("POST", "/api/admin", { action: "state", scope: "expenseCategory", id: entry.id, state: "archived" });
    const hidden = await owner.request("GET", "/api/transaction-categories");
    assert.equal(hidden.builtIn.expense.includes(entry.id), false);
    assert.ok(hidden.global.some(row => row.id === entry.id), "Historical category metadata remains");
  });
  await scenario("admin reset revokes prior login and records no password", async () => {
    const replacement = "New-test-password-2027!";
    const details = await admin.request("GET", `/api/admin?view=user&id=${ownerId}&section=bankAccounts`);
    assert.ok(details.user.lastSeenAt);
    assert.equal(JSON.stringify(details).includes("passwordHash"), false);
    await admin.request("POST", "/api/admin", { action: "resetPassword", id: ownerId, password: replacement });
    await owner.request("GET", "/api/auth/me", undefined, 401);
    await owner.request("POST", "/api/auth/login", { email, password }, 401);
    await owner.request("POST", "/api/auth/login", { email, password: replacement });
    assert.equal((await owner.request("GET", "/api/auth/me")).user.userId, ownerId);
    const audit = await admin.request("GET", "/api/admin?view=audit");
    assert.ok(audit.rows.some(row => row.action === "resetPassword" && row.target === ownerId));
    assert.equal(JSON.stringify(audit).includes(replacement), false);
    await owner.request("POST", "/api/auth/logout");
    await owner.request("GET", "/api/auth/me", undefined, 401);
  });
  return { passed, browserAccount: { email: otherEmail, password } };
}
