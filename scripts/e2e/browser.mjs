import assert from "node:assert/strict";
import { createRequire } from "node:module";

// Optional browser suite. API E2E has no Playwright dependency; install the
// documented pinned dev-only browser package locally if running this suite.
export async function runBrowserScenarios({ base, nonce, browserAccount, adminEmail, adminPassword }) {
  const require = createRequire(import.meta.url);
  let chromium;
  try { ({ chromium } = require("playwright")); }
  catch { throw new Error("Browser E2E requires the optional Playwright installation. See docs/ai/TESTING.md."); }
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.MOLIFE_TEST_CHROMIUM ? { executablePath: process.env.MOLIFE_TEST_CHROMIUM } : {}),
  });
  const newContext = async viewport => {
    const context = await browser.newContext({ viewport, serviceWorkers: "block" });
    // No external provider or tracking traffic from the browser smoke suite.
    await context.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin !== base || ["/api/market/quotes", "/api/markets/returns", "/api/markets/premarket"].includes(url.pathname)) return route.abort();
      return route.continue();
    });
    return context;
  };
  const login = async (context, email, password, destination) => {
    const page = await context.newPage();
    const response = await page.goto(base + "/login");
    assert.equal(await response.headerValue("x-molife-test-run"), nonce);
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[type="password"]').fill(password);
    await Promise.all([page.waitForURL(base + destination), page.locator("form button").first().click()]);
    return page;
  };
  try {
    const mobile = await newContext({ width: 390, height: 844 });
    const user = await login(mobile, browserAccount.email, browserAccount.password, "/home");
    await user.goto(base + "/admin");
    await user.getByRole("heading", { name: "دسترسی محدود" }).waitFor({ state: "visible" });
    console.log("PASS browser: mobile login and forbidden admin page");
    await mobile.close();
    const desktop = await newContext({ width: 1440, height: 900 });
    const page = await login(desktop, adminEmail, adminPassword, "/admin");
    await page.getByRole("button", { name: "کاربران", exact: true }).waitFor({ state: "visible" });
    await page.getByRole("button", { name: "کاربران", exact: true }).click();
    await page.getByRole("button", { name: /مشاهده حساب/ }).first().waitFor({ state: "visible" });
    console.log("PASS browser: desktop admin login, sidebar and user listing");
    await desktop.close();
    return 2;
  } finally { await browser.close(); }
}
