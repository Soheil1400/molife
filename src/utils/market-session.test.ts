import { describe, it, expect } from "vitest";
import { marketSession, formatMarketOpening, extractPremarket } from "@/utils/market-session";
const at = (date: string) => Date.parse(date);
describe("market sessions and pre-market quotes", () => {
  it("uses NY trading hours and daylight saving time", () => {
    expect(marketSession("aapl","stocks", at("2026-07-07T13:29:00Z"))?.open).toBe(false);
    expect(marketSession("aapl","stocks", at("2026-07-07T13:30:00Z"))?.open).toBe(true);
    expect(marketSession("aapl","stocks", at("2026-12-22T14:29:00Z"))?.open).toBe(false);
    expect(marketSession("aapl","stocks", at("2026-12-22T14:30:00Z"))?.open).toBe(true);
  });
  it("skips Christmas holiday, weekend, and honors early closes", () => {
    const session = marketSession("aapl","stocks", at("2026-12-24T18:01:00Z"));
    expect(session?.open).toBe(false);
    expect(session?.nextOpen).toBe(at("2026-12-28T14:30:00Z"));
    expect(formatMarketOpening(session!.nextOpen!, "en", at("2026-12-24T18:01:00Z"))).toContain("Mon");
  });
  it("keeps crypto 24/7 and models daily commodities break", () => {
    expect(marketSession("btc","crypto")).toBeNull();
    expect(marketSession("gold","commodities", at("2026-12-22T22:30:00Z"))?.open).toBe(false);
    expect(marketSession("gold","commodities", at("2026-12-22T23:01:00Z"))?.open).toBe(true);
  });
  it("uses only today's pre-market trades and calculates change against previous close", () => {
    const start = at("2026-12-22T09:00:00Z") / 1000;
    const end = at("2026-12-22T14:30:00Z") / 1000;
    const chart = { meta: { currentTradingPeriod: { pre: { start, end } }, chartPreviousClose: 100 }, timestamp: [start, end-60, end], indicators: { quote: [{ close: [101, 103, 105] }] } };
    expect(extractPremarket(chart, end * 1000)?.price).toBe(103);
    expect(extractPremarket(chart, end * 1000)?.changePercent).toBeCloseTo(3);
    expect(extractPremarket(chart, (end + 86400) * 1000)).toBeNull();
  });
});
