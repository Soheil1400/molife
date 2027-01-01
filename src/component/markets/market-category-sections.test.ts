import { describe, expect, it } from "vitest";
import type { MarketCatalogItem, MarketCatalogResponse } from "@/model/market";
import { marketCategorySections } from "./market-category-sections";

const item = (id: string, category: MarketCatalogItem["category"], fa: string): MarketCatalogItem => ({
  id, category, fa, en: id, unit: "toman", logo: "", descriptionFa: "", descriptionEn: "",
});
const items = [
  item("stock-b", "iranStocks", "نماد دوم"),
  item("stock-a", "iranStocks", "نماد اول"),
  item("gold-fund", "goldFunds", "صندوق طلا"),
];
const catalog: MarketCatalogResponse = {
  items,
  categories: [
    { id: "goldFunds", fa: "صندوق طلا", en: "Gold funds" },
    { id: "iranStocks", fa: "سهام", en: "Stocks" },
  ],
  inactiveItems: [item("archived", "iranStocks", "نماد قدیمی")],
  inactiveCategories: [{ id: "iranSilver", fa: "نقره", en: "Silver" }],
  itemOrderCustomized: true,
  categoryOrderCustomized: true,
};
const base = { market: "iran" as const, locale: "fa" as const, search: "", iranGroup: null, stockIndustry: "all", catalog, iranError: false };

describe("market category section derivation", () => {
  it("keeps custom category order, hides archived categories and counts only active items", () => {
    const model = marketCategorySections(base);
    expect(model.showIranHub).toBe(true);
    expect(model.sections).toEqual([]);
    expect(model.iranGroups.slice(0, 2).map(group => group.id)).toEqual(["gold", "stocks"]);
    expect(model.iranGroups.map(group => group.id)).not.toContain("silver");
    expect(model.iranCounts.stocks).toBe(2);
  });

  it("uses the catalog for the stock board on provider failure, without a bulk exchange quote request", () => {
    const model = marketCategorySections({ ...base, iranGroup: "stocks", iranError: true });
    expect(model.sectionIds).toEqual(["stock-b", "stock-a"]);
    expect(model.listedIds).toEqual([]);
    expect(model.iranStockGroups[0].ids).not.toContain("archived");
  });

  it("respects custom item order for provider groups and normalizes search", () => {
    const iranEquities = {
      groups: [{ id: "industry", fa: "صنعت", en: "Industry", marketCap: 0, ids: ["stock-a", "archived", "stock-b"] }],
      quotes: [],
    };
    const industry = marketCategorySections({ ...base, iranGroup: "stocks", stockIndustry: "industry", iranEquities });
    expect(industry.sectionIds).toEqual(["stock-b", "stock-a"]);
    const search = marketCategorySections({ ...base, search: "صندوق‌ طلا" });
    expect(search.iranHubSearch).toBe(true);
    expect(search.sectionIds).toEqual(["gold-fund"]);
    expect(search.listedIds).toEqual(["gold-fund"]);
  });
});
