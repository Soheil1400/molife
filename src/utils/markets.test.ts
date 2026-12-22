import { beforeEach, describe, expect, it } from "vitest";
import {
  DEFAULT_MARKET_IDS,
  LEGACY_DEFAULT_MARKET_IDS,
  MARKET_CATALOG,
  MARKET_CATEGORIES,
  isMarketId,
  marketItemMatches,
  marketLabel,
} from "@/utils/market-catalog";
import {
  MARKET_ORDER_KEY,
  orderQuotes,
  quoteDigits,
  readOrder,
  sameIds,
} from "@/utils/market-watchlist";
import type { MarketQuote } from "@/model/market";

describe("markets", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("recognizes catalog ids and labels", () => {
    expect(isMarketId("btc")).toBe(true);
    expect(isMarketId("unknown")).toBe(false);
    expect(marketLabel("btc", "fa")).toBe("بیت‌کوین");
    expect(marketLabel("btc", "en")).toBe("Bitcoin");
    expect(marketLabel("lv_ahrm", "fa")).toBe("صندوق اهرم");
  });

  it("keeps crypto and stocks at 50 items and adds Iran categories last", () => {
    expect(MARKET_CATALOG.filter((item) => item.category === "crypto")).toHaveLength(50);
    const stocks = MARKET_CATALOG.filter((item) => item.category === "stocks");
    expect(stocks).toHaveLength(50);
    expect(stocks[0]?.id).toBe("sp500");
    expect(stocks[1]?.id).toBe("nasdaq");
    expect(MARKET_CATEGORIES.at(-2)?.id).toBe("iranStocks");
    expect(MARKET_CATEGORIES.at(-1)?.id).toBe("iranLeveraged");
    expect(MARKET_CATALOG.some((item) => item.id === "ir_iro1fold0001")).toBe(true);
    expect(MARKET_CATALOG.filter((item) => item.category === "iranLeveraged")).toHaveLength(9);
  });

  it("filters catalog items while typing", () => {
    const foolad = MARKET_CATALOG.find((item) => item.id === "ir_iro1fold0001");
    expect(foolad).toBeTruthy();
    expect(marketItemMatches(foolad!, "فولاد", "fa")).toBe(true);
    expect(marketItemMatches(foolad!, "مبارکه", "fa")).toBe(true);
    expect(marketItemMatches(foolad!, "اپل", "fa")).toBe(false);
  });

  it("reads default, stored, and legacy watchlists", () => {
    expect(readOrder()).toEqual([...DEFAULT_MARKET_IDS]);
    localStorage.setItem(MARKET_ORDER_KEY, JSON.stringify(["btc", "eth", "nope"]));
    expect(readOrder()).toEqual(["btc", "eth"]);
    localStorage.setItem(MARKET_ORDER_KEY, JSON.stringify([...LEGACY_DEFAULT_MARKET_IDS]));
    expect(readOrder()).toEqual(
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
  });
});
