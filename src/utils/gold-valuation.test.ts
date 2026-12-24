import { describe, expect, it } from "vitest";
import type { MarketQuote, MarketUnit } from "@/model/market";
import { calculateDomesticGoldValuation, DOMESTIC_GOLD_FINE_GRAMS, isDomesticGold } from "@/utils/gold-valuation";

const makeQuote = (id: string, price: number, unit: MarketUnit = "toman", stale = false): MarketQuote => ({
  id, price, unit, stale, changePercent: null, high: null, low: null, logo: "", updatedAt: "",
});
const gold = makeQuote("gold", 3110.34768, "usd");
const dollar = makeQuote("fx_usd", 100_000);

describe("domestic gold valuation", () => {
  it.each(Object.entries(DOMESTIC_GOLD_FINE_GRAMS))("calculates fair value, premium and implied USD for %s", (id, grams) => {
    // At USD 100/g fine gold, a 10% premium implies 110,000 toman/USD.
    const fair = grams * 100 * 100_000;
    const value = calculateDomesticGoldValuation(makeQuote(id, fair * 1.1), gold, dollar)!;
    expect(value.fairPrice).toBeCloseTo(fair, 4);
    expect(value.bubble).toBeCloseTo(fair * 0.1, 4);
    expect(value.bubblePercent).toBeCloseTo(10);
    expect(value.impliedDollar).toBeCloseTo(110_000);
  });

  it("rejects stale, missing, invalid, and non-gold quotes", () => {
    const local = makeQuote("gold18", 6_000_000);
    expect(calculateDomesticGoldValuation(local, gold, dollar)?.bubblePercent).toBeCloseTo(-20);
    expect(calculateDomesticGoldValuation({ ...local, stale: true }, gold, dollar)).toBeNull();
    expect(calculateDomesticGoldValuation(local, { ...gold, stale: true }, dollar)).toBeNull();
    expect(calculateDomesticGoldValuation(local, gold, undefined)).toBeNull();
    expect(calculateDomesticGoldValuation(local, gold, { ...dollar, price: 0 })).toBeNull();
    expect(calculateDomesticGoldValuation(local, gold, makeQuote("usdt", 100000))).toBeNull();
    expect(isDomesticGold("toString")).toBe(false);
    expect(calculateDomesticGoldValuation(makeQuote("gf_ayar", 1_000), gold, dollar)).toBeNull();
  });
});
