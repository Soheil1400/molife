import { describe, expect, it } from "vitest";
import { assetBuyCurrency, costAssetInToman, parseBuyPrice } from "@/utils/asset-math";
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
});
