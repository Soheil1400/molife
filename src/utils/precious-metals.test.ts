import { describe, expect, it } from "vitest";
import { MARKET_CATALOG } from "@/server/market-seed-catalog";
import { marketDescription } from "@/utils/market-descriptions";
import { metalReferenceIds, metalMarketTitle, PRECIOUS_METALS, preciousMetalSections } from "@/utils/market-pages";
import { calculateDomesticSilverValuation } from "@/utils/gold-valuation";
import type { MarketCatalogItem, MarketQuote, MarketUnit } from "@/model/market";

const items: MarketCatalogItem[] = MARKET_CATALOG.map(item => ({
  ...item, descriptionFa: marketDescription(item.id, "fa"), descriptionEn: marketDescription(item.id, "en"),
}));
const makeQuote = (id: string, price: number, unit: MarketUnit = "toman", stale = false): MarketQuote => ({
  id, price, unit, stale, changePercent: null, high: null, low: null, logo: "", updatedAt: "",
});

describe("precious metal markets", () => {
  it("does not list or request any symbols on the landing page until searching", () => {
    expect(preciousMetalSections(items, "fa")).toEqual([]);
    expect(preciousMetalSections(items, "fa", undefined, "   ")).toEqual([]);
    expect(PRECIOUS_METALS.gold.href).toBe("/markets/gold/gold");
    expect(PRECIOUS_METALS.silver.href).toBe("/markets/gold/silver");
  });
  it("keeps all gold categories in the gold page and three silver categories in silver", () => {
    const gold = preciousMetalSections(items, "fa", "gold");
    const silver = preciousMetalSections(items, "fa", "silver");
    expect(gold.map(section => section.id)).toEqual(["online-gold", "domestic-gold", "gold-funds"]);
    expect(silver.map(section => section.id)).toEqual(["domestic-silver", "online-silver", "silver-funds"]);
    expect(silver[0].items.map(item => item.id)).toEqual(["silver999"]);
    expect(silver[1].items).toHaveLength(11);
    expect(silver[2].items).toHaveLength(items.filter(item => item.category === "iranSilver").length);
    expect(silver[2].items.length).toBeGreaterThan(0);
    expect(gold.flatMap(section => section.items).every(item => item.category !== "onlineSilver" && item.category !== "iranSilver")).toBe(true);
    expect(metalMarketTitle("silver", "fa")).toBe("بازار نقره");
  });
  it("searches both markets from the landing page but only the selected market inside it", () => {
    const search = preciousMetalSections(items, "fa", undefined, "وال گلد").flatMap(section => section.items.map(item => item.id));
    expect(search).toContain("wallgold");
    expect(search).toContain("os_wallgold");
    expect(preciousMetalSections(items, "fa", "silver", "سکه امامی")).toEqual([]);
    expect(preciousMetalSections(items, "fa", undefined, "نقرابی")[0]?.items[0]?.id).toBe("sf_noghrabi");
    expect(preciousMetalSections(items, "en", undefined, "nonexistent")).toEqual([]);
  });
  it("requests fixed reference quotes even if the matching local card is outside the viewport", () => {
    expect(metalReferenceIds("gold")).toEqual(["gold18", "gold", "fx_usd"]);
    expect(metalReferenceIds("silver")).toEqual(["silver999", "silver", "fx_usd"]);
    expect(items.find(item => item.id === "silver999")?.unit).toBe("toman");
  });
  it("calculates 999-fine silver premium in toman per gram from XAG and free-market USD", () => {
    const local = makeQuote("silver999", 109890);
    const global = makeQuote("silver", 31.1034768, "usd");
    const dollar = makeQuote("fx_usd", 100000);
    const result = calculateDomesticSilverValuation(local, global, dollar)!;
    expect(result.fairPrice).toBeCloseTo(99900);
    expect(result.bubble).toBeCloseTo(9990);
    expect(result.bubblePercent).toBeCloseTo(10);
    expect(result.impliedDollar).toBeCloseTo(110000);
    expect(calculateDomesticSilverValuation(local, { ...global, stale: true }, dollar)).toBeNull();
    expect(calculateDomesticSilverValuation(local, { ...global, id: "gold" }, dollar)).toBeNull();
    expect(calculateDomesticSilverValuation(local, global, { ...dollar, id: "usdt" })).toBeNull();
    expect(calculateDomesticSilverValuation({ ...local, price: 0 }, global, dollar)).toBeNull();
  });
});
