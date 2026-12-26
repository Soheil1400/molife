import { beforeEach, describe, expect, it } from "vitest";
import { MARKET_CATALOG, MARKET_CATEGORIES } from "@/server/market-seed-catalog";
import {
  DEFAULT_MARKET_IDS,
  LEGACY_DEFAULT_MARKET_IDS,
  catalogMap,
  isMarketId,
  marketItemMatches,
  marketKindBadge,
  marketLabel,
} from "@/utils/market-catalog";
import {
  MARKET_ORDER_KEY,
  orderQuotes,
  quoteDigits,
  readOrder,
  sameIds,
} from "@/utils/market-watchlist";
import type { MarketCatalogItem, MarketQuote } from "@/model/market";

function asCatalogItem(
  item: (typeof MARKET_CATALOG)[number],
): MarketCatalogItem {
  return {
    ...item,
    descriptionFa: "توضیح",
    descriptionEn: "Description",
  };
}

describe("markets", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("recognizes catalog ids and labels", () => {
    const items = catalogMap(MARKET_CATALOG.map(asCatalogItem));
    expect(isMarketId("btc", items)).toBe(true);
    expect(isMarketId("unknown", items)).toBe(false);
    expect(marketLabel(items.btc, "fa")).toBe("بیت‌کوین");
    expect(marketLabel(items.btc, "en")).toBe("Bitcoin");
    expect(marketLabel(items.lv_ahrm, "fa")).toBe("صندوق اهرم");
    expect(marketLabel(items.sf_noghrabi, "fa")).toBe("صندوق نقرابی");
    expect(marketKindBadge(items.sf_noghrabi, "fa")).toBeNull();
    expect(marketLabel(items.fi_pasargad, "fa")).toBe("صندوق پاسارگاد");
  });

  it("keeps crypto and stocks at 50 items and adds Iran categories last", () => {
    expect(MARKET_CATALOG.filter((item) => item.category === "crypto")).toHaveLength(50);
    const stocks = MARKET_CATALOG.filter((item) => item.category === "stocks");
    expect(stocks).toHaveLength(50);
    expect(stocks[0]?.id).toBe("sp500");
    expect(stocks[1]?.id).toBe("nasdaq");
    expect(MARKET_CATEGORIES.at(-4)?.id).toBe("iranStocks");
    expect(MARKET_CATEGORIES.at(-3)?.id).toBe("iranLeveraged");
    expect(MARKET_CATEGORIES.at(-2)?.id).toBe("iranSilver");
    expect(MARKET_CATEGORIES.at(-1)?.id).toBe("iranFixedIncome");
    expect(MARKET_CATALOG.some((item) => item.id === "ir_iro1fold0001")).toBe(true);
    expect(MARKET_CATALOG.filter((item) => item.category === "iranLeveraged")).toHaveLength(9);
    expect(MARKET_CATALOG.filter((item) => item.category === "iranSilver")).toHaveLength(17);
    expect(MARKET_CATALOG.filter((item) => item.category === "iranFixedIncome")).toHaveLength(31);
    expect(MARKET_CATALOG.find((item) => item.id === "sf_noghrabi")?.logo).toBe("/brands/silver.svg");
    expect(MARKET_CATALOG.find((item) => item.id === "fi_pasargad")?.logo).toBe("/brands/iran-fixed-income.svg");
  });

  it("filters catalog items while typing", () => {
    const foolad = MARKET_CATALOG.find((item) => item.id === "ir_iro1fold0001");
    expect(foolad).toBeTruthy();
    const item = asCatalogItem(foolad!);
    expect(marketItemMatches(item, "فولاد", "fa")).toBe(true);
    expect(marketItemMatches(item, "مبارکه", "fa")).toBe(true);
    expect(marketItemMatches(item, "اپل", "fa")).toBe(false);
  });

  it("reads default, stored, and legacy watchlists", () => {
    const known = MARKET_CATALOG.map((item) => item.id);
    expect(readOrder(known)).toEqual([...DEFAULT_MARKET_IDS]);
    localStorage.setItem(MARKET_ORDER_KEY, JSON.stringify(["btc", "eth", "nope"]));
    expect(readOrder(known)).toEqual(["btc", "eth"]);
    localStorage.setItem(MARKET_ORDER_KEY, JSON.stringify([...LEGACY_DEFAULT_MARKET_IDS]));
    expect(readOrder(known)).toEqual(
      LEGACY_DEFAULT_MARKET_IDS.filter((id) => !["bond30", "bond10", "bond2"].includes(id)),
    );
  });

  it("orders quotes and detects toman digits", () => {
    expect(sameIds(["a", "b"], ["b", "a"])).toBe(true);
    const quotes: MarketQuote[] = [
      {
        id: "usdt",
        price: 293800.5,
        changePercent: 1,
        high: 294000,
        low: 289000,
        unit: "toman",
        logo: "/brands/tether.svg",
        stale: false,
        updatedAt: "2026-01-01",
      },
    ];
    expect(orderQuotes(["btc", "usdt"], quotes)).toEqual([null, quotes[0]]);
    expect(quoteDigits(quotes[0])).toBe(1);
    expect(quoteDigits({ ...quotes[0], id: "fi_pasargad", price: 10000 })).toBe(2);
  });
});
