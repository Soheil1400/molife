import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadQuotes, loadSnapshot, quoteIds, saveQuotes, saveSnapshot, snapshotKey } from "./cache";
import type { MarketQuote } from "@/model/market";

const db = vi.hoisted(() => new Map<string, unknown>());
vi.mock("./store", () => ({
  writeLocal: async (key: string, value: unknown) => { db.set(key, value); },
  readLocal: async (key: string) => db.get(key),
  listLocal: async (prefix: string) => [...db].filter(([key]) => key.startsWith(prefix)).map(([key,value]) => ({key,value})),
  deleteLocal: async (key: string) => { db.delete(key); },
}));
beforeEach(() => db.clear());
const quote: MarketQuote = { id: "gold", price: 2500, unit: "usd", logo: "", high: null, low: null, changePercent: null, stale: false, updatedAt: "2026-12-28T10:00:00Z" };

describe("offline read cache", () => {
  it("normalizes timestamp-only cache busting but does not collapse report ranges or cache auth/write responses", () => {
    expect(snapshotKey("/api/assets?t=1", "GET")).toBe("/api/assets");
    expect(snapshotKey("/api/transactions?year=1405&month=10", "GET")).not.toBe(snapshotKey("/api/transactions?year=1405&month=9", "GET"));
    expect(snapshotKey("/api/auth/me", "GET")).toBeNull();
    expect(snapshotKey("/api/profile", "PATCH")).toBeNull();
    expect(snapshotKey("/api/transactions", "POST")).toBeNull();
  });
  it("isolates accounts and marks cached prices stale without fabricating missing prices", async () => {
    await saveSnapshot("A", "/api/assets", { assets: [{ id: "a" }], quotes: [quote] });
    expect(await loadSnapshot("B", "/api/assets")).toBeUndefined();
    expect(await loadSnapshot("A", "/api/assets")).toMatchObject({ quotes: [{ stale: true }] });
    await saveQuotes("A", [quote]);
    await saveQuotes("A", [{ ...quote, stale: true, price: 0 }]);
    expect(await loadQuotes("B", ["gold"])).toEqual({ quotes: [], updatedAt: "" });
    expect(await loadQuotes("A", ["gold","missing"])).toMatchObject({ quotes: [{ id: "gold", price: 2500, stale: true }] });
    expect(quoteIds("/api/market/quotes", "POST", '{"ids":["gold","gold"]}')).toEqual(["gold"]);
  });
});
