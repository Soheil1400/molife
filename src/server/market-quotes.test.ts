import { afterEach, describe, expect, it, vi } from "vitest";
import { getMarketQuotes } from "@/server/markets";

vi.mock("@/server/market-catalog", () => ({
  getMarketCatalogMap: async () => ({
    fx_usd: { id: "fx_usd", category: "currency", unit: "toman", logo: "" },
    btc: { id: "btc", category: "crypto", unit: "usd", logo: "" },
    wallgold: { id: "wallgold", category: "onlineGold", unit: "toman", logo: "" },
    aapl: { id: "aapl", category: "stocks", unit: "usd", logo: "" },
    gold: { id: "gold", category: "commodities", unit: "usd", logo: "" },
  }),
}));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("market quote provider facade", () => {
  it("combines independent providers with original IDs, units, sign, range and fallback metadata", async () => {
    vi.stubEnv("FINNHUB_API_KEY", "");
    const fetchMock = vi.fn(async (url: string) => {
      const host = new URL(url).hostname;
      if (host === "call.tgju.org") {
        return Response.json({ current: { price_dollar_rl: { p: "1,200,000", dp: "1.5", dt: "low", h: "1,210,000", l: "1,190,000" } } });
      }
      if (host === "api.coingecko.com") {
        return Response.json([{ id: "bitcoin", current_price: 90_000, price_change_percentage_24h: 2, high_24h: 91_000, low_24h: 89_000 }]);
      }
      if (host === "api.wallgold.ir") {
        return Response.json({ result: [{ symbol: "GLD_18C_750TMN", marketCap: { lastPrice: 10_000_000, "24hChangePrice": 1, "24hHighPrice": 10_100_000, "24hLowPrice": 9_900_000 } }] });
      }
      if (host === "query1.finance.yahoo.com") {
        return Response.json({ spark: { result: [{ symbol: "AAPL", response: [{ meta: { regularMarketPrice: 200, regularMarketChangePercent: 0.5, regularMarketDayHigh: 202, regularMarketDayLow: 199 } }] }] } });
      }
      if (host === "scanner.tradingview.com") {
        return Response.json({}, { status: 503 });
      }
      if (host === "api.gold-api.com") {
        return Response.json({ price: 2500, updatedAt: "2026-01-01T10:00:00Z" });
      }
      throw new Error("Unexpected provider " + host);
    });
    vi.stubGlobal("fetch", fetchMock);
    const ids = ["fx_usd", "btc", "wallgold", "aapl", "gold"];
    const quotes = await getMarketQuotes([...ids, "btc", "not-in-catalog"]);
    expect(quotes.map(q => q.id)).toEqual(ids);
    expect(quotes.every(q => !q.stale)).toBe(true);
    expect(quotes).toMatchObject([
      { price: 120_000, changePercent: -1.5, high: 121_000, low: 119_000, unit: "toman" },
      { price: 90_000, changePercent: 2, high: 91_000, low: 89_000, unit: "usd" },
      { price: 10_000_000, changePercent: 1, high: 10_100_000, low: 9_900_000, unit: "toman" },
      { price: 200, changePercent: 0.5, high: 202, low: 199, unit: "usd" },
      { price: 2500, changePercent: null, sourceUpdatedAt: "2026-01-01T10:00:00.000Z", unit: "usd" },
    ]);
    const calls = fetchMock.mock.calls.length;
    expect(await getMarketQuotes(ids, { fresh: true })).toEqual(quotes);
    expect(fetchMock).toHaveBeenCalledTimes(calls);
  });
});
