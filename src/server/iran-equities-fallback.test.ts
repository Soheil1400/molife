import { describe, expect, it, vi } from "vitest";
import type { MarketCatalogItem } from "@/model/market";
import { iranEquitiesCacheTtlMs } from "@/utils/quote-ttl";
import { buildTsetmcEquities, createIranEquitiesLoader } from "./iran-equities";
vi.mock("@/server/market-catalog", () => ({ getMarketCatalogMap: vi.fn() }));

const item = (id: string, ticker: string): MarketCatalogItem => ({
  id, fa: ticker, en: ticker, category: "iranStocks", unit: "toman", logo: "", descriptionFa: "", descriptionEn: "",
});
const catalog = [
  item("ir_iro1fold0001", "فولاد"),
  item("ir_iro1bmlt0001", "وبملت"),
  item("missing", "بدون قیمت"),
];
const exchange = [
  { insID: "IRO1FOLD0001", lva: "فولاد", csv: "27 ", pdv: 1031, pcl: 1002, qtj: 10000, qtc: 10310000, ztd: 5000, pe: 5 },
  { insID: "IRO1BMLT0001", lva: "وبملت", csv: "57", pdv: 5000, pcl: 4900, ztd: 1000 },
];
const date = "2026-12-24T11:00:00Z";
describe("Iran equity fallback", () => {
  it("uses the TSETMC industry codes and symbol IDs, keeps trade metrics and retains unquoted catalog stocks", () => {
    const data = buildTsetmcEquities(catalog, exchange, date);
    expect(data.groups.flatMap(group => group.ids).sort()).toEqual(catalog.map(item => item.id).sort());
    expect(data.groups.find(group => group.id === "metals")).toEqual(expect.objectContaining({ ids: ["ir_iro1fold0001"], marketCap: 501000 }));
    expect(data.groups.find(group => group.id === "banks")?.ids).toEqual(["ir_iro1bmlt0001"]);
    expect(data.quotes[0]).toEqual(expect.objectContaining({
      price: 103.1, stale: false, iranTrading: { lastPrice: 103.1, closingPrice: 100.2, volume:10000, value:1031000, pe:5 },
    }));
  });
  it("returns live exchange fallback when Shakhesban fails", async () => {
    const primary = vi.fn(async () => { throw new Error("503"); });
    const secondary = vi.fn(async () => exchange);
    const load = createIranEquitiesLoader(primary, secondary, () => Date.parse(date));
    const data = await load(catalog);
    expect(data.source).toBe("tsetmc");
    expect(data.quotes).toHaveLength(2);
    expect(data.updatedAt).toBe(new Date(date).toISOString());
    await load(catalog);
    expect(secondary).toHaveBeenCalledTimes(1);
  });
  it("chooses a more complete exchange snapshot when only some pages are returned", async () => {
    const primary = vi.fn(async () => [{ quote: { symbol: "فولاد", final_price: 1000 } }]);
    const load = createIranEquitiesLoader(primary, async () => exchange, () => Date.parse(date));
    expect((await load(catalog)).source).toBe("tsetmc");
  });
  it("uses last good data as stale, preserving its original timestamp when both APIs fail", async () => {
    let now = Date.parse(date);
    const primary = vi.fn(async () => { throw new Error("offline"); });
    const secondary = vi.fn(async () => exchange);
    const load = createIranEquitiesLoader(primary, secondary, () => now);
    const first = await load(catalog);
    now += iranEquitiesCacheTtlMs(now) + 1;
    secondary.mockRejectedValue(new Error("offline"));
    const data = await load(catalog);
    expect(data.source).toBe("cache");
    expect(data.updatedAt).toBe(first.updatedAt);
    expect(data.quotes.every(quote => quote.stale)).toBe(true);
    expect(data.groups).toEqual(first.groups);
  });
  it("keeps all catalog symbols visible without fake prices on a cold total outage", async () => {
    const fail = async () => { throw new Error("offline"); };
    const load = createIranEquitiesLoader(fail, fail, () => Date.parse(date));
    const data = await load(catalog);
    expect(data.source).toBe("catalog");
    expect(data.updatedAt).toBeUndefined();
    expect(data.quotes).toEqual([]);
    expect(data.groups.flatMap(group => group.ids)).toEqual(catalog.map(item => item.id));
  });
});
