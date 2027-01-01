import { describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => {
  const upsert = vi.fn(), audit = vi.fn(), findMany = vi.fn();
  const tx = { catalogPreference: { upsert, findMany }, adminAuditLog: { create: audit } };
  return { upsert, audit, findMany, transaction: vi.fn((work: (tx: unknown) => unknown) => work(tx)), raw: vi.fn() };
});
vi.mock("@/server/prisma", () => ({ prisma: { $transaction: mocks.transaction } }));
vi.mock("@/server/market-catalog", () => ({ getAllMarketCatalog: mocks.raw }));
vi.mock("@/server/loan-catalog", () => ({ bankCatalogEntries: vi.fn(), getAllLoanCatalog: vi.fn() }));
vi.mock("@/server/catalog-preferences", () => ({ getCatalogPreferences: mocks.findMany }));
import { changeCatalog, listManagedCatalog } from "./catalog";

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
