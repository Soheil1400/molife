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
  it("tracks the US cash Treasury session for bond yields", () => {
    expect(marketSession("bond10", "commodities", at("2026-12-22T12:59:00Z"))?.open).toBe(false);
    expect(marketSession("bond10", "commodities", at("2026-12-22T13:00:00Z"))?.open).toBe(true);
    expect(marketSession("bond10", "commodities", at("2026-12-22T22:00:00Z"))?.open).toBe(false);
    expect(marketSession("bond2", "commodities", at("2026-12-25T15:00:00Z"))?.open).toBe(false);
    expect(marketSession("bond30", "commodities", at("2026-12-26T15:00:00Z"))?.open).toBe(false);
  });
  it.each(["gold", "silver", "copper", "wti", "brent"])("closes %s through Christmas and reopens Monday in Tehran", (id) => {
    const next = at("2026-12-27T23:00:00Z");
    for (const date of ["2026-12-24T20:00:00Z", "2026-12-24T23:30:00Z", "2026-12-25T10:00:00Z", "2026-12-27T22:59:59Z"]) {
      const session = marketSession(id, "commodities", at(date));
      expect(session?.open).toBe(false);
      expect(session?.nextOpen).toBe(next);
    }
    expect(marketSession(id, "commodities", next)?.open).toBe(true);
    expect(marketSession(id, "commodities", at("2027-01-01T10:00:00Z"))?.open).toBe(false);
  });
  it("honors distinct Christmas Eve and New Year Eve energy/metal hours", () => {
    expect(marketSession("gold", "commodities", at("2026-12-24T18:44:00Z"))?.open).toBe(true);
    expect(marketSession("gold", "commodities", at("2026-12-24T18:45:00Z"))?.open).toBe(false);
    expect(marketSession("brent", "commodities", at("2026-12-24T18:59:00Z"))?.open).toBe(true);
    expect(marketSession("brent", "commodities", at("2026-12-24T19:00:00Z"))?.open).toBe(false);
    expect(marketSession("brent", "commodities", at("2026-12-31T20:00:00Z"))?.nextOpen).toBe(at("2027-01-03T23:00:00Z"));
  });
  it.each([["ir_foolad", "iranStocks"], ["il_ahrom", "iranLeveraged"]] as const)("closes %s at 13:00 Tehran", (id, category) => {
    const start = marketSession(id, category, at("2026-12-28T05:30:00Z"));
    expect(start?.open).toBe(true);
    expect(start?.sessionStart).toBe(at("2026-12-28T05:30:00Z"));
    expect(start?.sessionEnd).toBe(at("2026-12-28T09:30:00Z"));
    expect(marketSession(id, category, at("2026-12-28T09:00:00Z"))?.open).toBe(true);
    expect(marketSession(id, category, at("2026-12-28T09:29:59Z"))?.open).toBe(true);
    const closed = marketSession(id, category, at("2026-12-28T09:30:00Z"));
    expect(closed?.open).toBe(false);
    expect(closed?.nextOpen).toBe(at("2026-12-29T05:30:00Z"));
    expect(marketSession(id, category, at("2026-12-22T09:30:00Z"))?.nextOpen).toBe(at("2026-12-26T05:30:00Z")); // holiday and weekend
    expect(marketSession(id, category, at("2026-12-24T06:00:00Z"))?.open).toBe(false);
  });
  it("handles Thursday gold-fund hours, Friday and Nowruz holidays", () => {
    const thu = marketSession("gf_ayar", "goldFunds", at("2026-12-24T10:00:00Z"));
    expect(thu?.open).toBe(true);
    expect(thu?.sessionStart).toBe(at("2026-12-24T08:30:00Z"));
    expect(thu?.sessionEnd).toBe(at("2026-12-24T11:30:00Z"));
    expect(marketSession("gf_ayar", "goldFunds", at("2026-12-24T11:30:00Z"))?.nextOpen).toBe(at("2026-12-26T08:30:00Z"));
    expect(marketSession("gf_ayar", "goldFunds", at("2027-03-21T10:00:00Z"))?.nextOpen).toBe(at("2027-03-25T08:30:00Z"));
  });
  it("uses gold-fund hours for silver funds and longer hours for fixed-income funds", () => {
    expect(marketSession("sf_noghrabi", "iranSilver", at("2026-12-24T10:00:00Z"))?.open).toBe(true);
    expect(marketSession("sf_noghrabi", "iranSilver", at("2026-12-22T08:00:00Z"))?.open).toBe(false);
    expect(marketSession("fi_pasargad", "iranFixedIncome", at("2026-12-22T05:00:00Z"))?.open).toBe(true);
    expect(marketSession("fi_pasargad", "iranFixedIncome", at("2026-12-22T14:30:00Z"))?.open).toBe(false);
    expect(marketSession("fi_pasargad", "iranFixedIncome", at("2026-12-24T10:00:00Z"))?.open).toBe(false);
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
