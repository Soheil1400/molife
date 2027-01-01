import { describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => {
  const upsert = vi.fn(), audit = vi.fn(), findMany = vi.fn();
  const tx = { catalogPreference: { upsert, findMany }, adminAuditLog: { create: audit } };
  return { upsert, audit, findMany, transaction: vi.fn((work: (tx: unknown) => unknown) => work(tx)), raw: vi.fn(), loanRaw: vi.fn() };
});
vi.mock("@/server/prisma", () => ({ prisma: { $transaction: mocks.transaction } }));
vi.mock("@/server/market-catalog", () => ({ getAllMarketCatalog: mocks.raw }));
vi.mock("@/server/loan-catalog", () => ({ bankCatalogEntries: vi.fn(), getAllLoanCatalog: mocks.loanRaw }));
vi.mock("@/server/catalog-preferences", () => ({ getCatalogPreferences: mocks.findMany }));
import { changeCatalog, listManagedCatalog, saveLoanDetails } from "./catalog";

describe("administrative catalog state", () => {
  const catalog = {
    categories: [{ id: "crypto", fa: "کریپتو", en: "Crypto" }, { id: "stocks", fa: "سهام", en: "Stocks" }],
    items: [
      { id: "btc", category: "crypto", fa: "بیت‌کوین", en: "Bitcoin" },
      { id: "nvda", category: "stocks", fa: "انویدیا", en: "Nvidia" },
      { id: "eth", category: "crypto", fa: "اتریوم", en: "Ethereum" },
    ],
  };
  it("uses a persistent state override, not a physical catalog deletion", async () => {
    mocks.raw.mockResolvedValue(catalog);
    mocks.findMany.mockResolvedValue([]);
    expect(await changeCatalog("admin", "marketItem", "btc", { action: "state", state: "archived" })).toBe(true);
    expect(mocks.upsert).toHaveBeenCalledWith(expect.objectContaining({ update: { state: "archived" } }));
    expect(mocks.audit).toHaveBeenCalledWith({ data: { actorId: "admin", action: "archived", target: "marketItem:btc" } });
    mocks.findMany.mockResolvedValue([{ itemId: "btc", state: "archived", sortOrder: null }]);
    expect((await listManagedCatalog("marketItem")).find(item => item.id === "btc")?.state).toBe("archived");
  });
  it("moves items inside the same group without changing the other market", async () => {
    mocks.upsert.mockClear();
    mocks.findMany.mockResolvedValue([]);
    await changeCatalog("admin", "marketItem", "eth", { action: "move", direction: "up" });
    expect(mocks.upsert).toHaveBeenCalledTimes(2);
    expect(mocks.upsert).toHaveBeenCalledWith(expect.objectContaining({ where: { scope_itemId: { scope: "marketItem", itemId: "eth" } }, update: { sortOrder: 0 } }));
    expect(mocks.upsert).toHaveBeenCalledWith(expect.objectContaining({ where: { scope_itemId: { scope: "marketItem", itemId: "btc" } }, update: { sortOrder: 2 } }));
  });
});

describe("global transaction categories", () => {
  it("creates a new category with stable ID, metadata and audit, and preserves an existing category ID on edit", async () => {
    const { saveGlobalCategory } = await import("./catalog");
    const metadata = { fa: "حیوان خانگی", en: "Pets", icon: "heart", color: "#34d399" };
    mocks.findMany.mockResolvedValue([]);
    mocks.upsert.mockClear();
    expect(await saveGlobalCategory("admin", "expenseCategory", "new", "createCategory", metadata)).toBe(true);
    expect(mocks.upsert).toHaveBeenCalledWith(expect.objectContaining({
      create: expect.objectContaining({ scope: "expenseCategory", itemId: expect.stringMatching(/^global-/), metadata }),
    }));
    expect(await saveGlobalCategory("admin", "expenseCategory", "daily", "editCategory", metadata)).toBe(true);
    expect(mocks.upsert).toHaveBeenCalledWith(expect.objectContaining({
      where: { scope_itemId: { scope: "expenseCategory", itemId: "daily" } }, update: { metadata },
    }));
    expect(await saveGlobalCategory("admin", "expenseCategory", "missing", "editCategory", metadata)).toBe(false);
    expect(await saveGlobalCategory("admin", "expenseCategory", "new", "createCategory", { ...metadata, icon: "bad" })).toBe(false);
  });
  it("includes an archived global category in the admin list with its saved name", async () => {
    mocks.findMany.mockResolvedValue([{ itemId: "global-pets", state: "archived", sortOrder: 20, metadata: { fa: "حیوان خانگی", en: "Pets", icon: "heart", color: "#34d399" } }]);
    expect((await listManagedCatalog("expenseCategory")).find(item => item.id === "global-pets")).toMatchObject({ fa: "حیوان خانگی", state: "archived", icon: "heart" });
  });
});

describe("editable loan guides", () => {
  it("persists category labels without overwriting visibility or order", async () => {
    mocks.findMany.mockResolvedValue([]);
    const metadata = { type: "category", fa: "طلای دیجیتال", en: "Digital gold" };
    expect(await saveLoanDetails("admin", "collateralCategory", "gold", metadata)).toBe(true);
    expect(mocks.upsert).toHaveBeenCalledWith({ where: { scope_itemId: { scope: "collateralCategory", itemId: "gold" } }, create: { scope: "collateralCategory", itemId: "gold", metadata }, update: { metadata } });
    expect(await saveLoanDetails("admin", "collateralCategory", "invalid", metadata)).toBe(false);
    mocks.findMany.mockResolvedValue([{ itemId: "gold", state: "hidden", sortOrder: 5, metadata }]);
    expect((await listManagedCatalog("collateralCategory")).find(row => row.id === "gold")).toMatchObject({ fa: metadata.fa, state: "hidden", loanEdit: metadata });
  });
  it("validates bank terms and preserves the bank's identity", async () => {
    const terms = { type: "bank", titleFa: "وام", titleEn: "Loan", kind: "qard", rate: 4, noteFa: "", noteEn: "" };
    mocks.loanRaw.mockResolvedValue({ banks: [{ id: "b", fa: "بانک", en: "Bank" }], offers: [{ id: "existing", bank: "b", ...terms }] });
    mocks.findMany.mockResolvedValue([]);
    expect(await saveLoanDetails("admin", "loanOffer", "existing", { ...terms, rate: 6 })).toBe(true);
    expect(await saveLoanDetails("admin", "loanOffer", "existing", { ...terms, rate: -1 })).toBe(false);
    expect(await saveLoanDetails("admin", "loanOffer", "missing", terms)).toBe(false);
  });
});
