import { describe, expect, it } from "vitest";
import {
  assetBuyCurrency,
  costAssetInToman,
  parseBuyPrice,
  valueAssetInToman,
} from "@/utils/asset-math";
import type { MarketQuote } from "@/model/market";

const usdt: MarketQuote = {
  id: "usdt",
  price: 100000,
  changePercent: 0,
  high: null,
  low: null,
  unit: "toman",
  logo: "/brands/tether.svg",
  stale: false,
  updatedAt: "2026-01-01",
};

describe("asset math", () => {
  it("picks buy currency by asset type", () => {
    expect(assetBuyCurrency("cash")).toBeNull();
    expect(assetBuyCurrency("usdt")).toBe("toman");
    expect(assetBuyCurrency("btc")).toBe("usd");
    expect(assetBuyCurrency("aapl", "usd")).toBe("usd");
    expect(assetBuyCurrency("gf_ayar", "toman")).toBe("toman");
  });

  it("computes cost in toman", () => {
    expect(costAssetInToman("usdt", 2, 280000, {})).toBe(560000);
    expect(costAssetInToman("btc", 0.5, 90000, { usdt })).toBe(4_500_000_000);
    expect(costAssetInToman("btc", 0.5, 90000, {})).toBeNull();
    expect(costAssetInToman("cash", 1, 100, {})).toBeNull();
  });

  it("parses buy price input", () => {
    expect(parseBuyPrice("")).toBeNull();
    expect(parseBuyPrice("12.5")).toBe(12.5);
    expect(Number.isNaN(parseBuyPrice("-1"))).toBe(true);
  });

  it("values catalog assets from live quotes", () => {
    const gold18: MarketQuote = { ...usdt, id: "gold18", price: 8_000_000 };
    const wallgold: MarketQuote = { ...usdt, id: "wallgold", price: 7_900_000 };
    const ayar: MarketQuote = { ...usdt, id: "gf_ayar", price: 65_280 };
    const apple: MarketQuote = { ...usdt, id: "aapl", price: 200, unit: "usd" };
    const gold: MarketQuote = { ...usdt, id: "gold", price: 2600, unit: "usd" };

    expect(valueAssetInToman("cash", 1000, {})).toBe(1000);
    expect(valueAssetInToman("gold18", 2, { gold18, wallgold })).toBe(16_000_000);
    expect(valueAssetInToman("gold18", 2, { wallgold })).toBe(15_800_000);
    expect(valueAssetInToman("gf_ayar", 3, { gf_ayar: ayar })).toBe(195_840);
    expect(valueAssetInToman("aapl", 2, { aapl: apple, usdt })).toBe(40_000_000);
    expect(valueAssetInToman("gold_global", 1, { gold, usdt })).toBe(260_000_000);
  });
});
