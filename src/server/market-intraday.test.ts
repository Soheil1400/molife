import { afterEach, describe, expect, it, vi } from "vitest";
import { getMarketIntraday } from "./market-returns";

vi.mock("@/server/market-catalog", () => ({
  isKnownMarketId: async (id: string) => ["aapl", "gold18", "btc", "daric"].includes(id),
  getMarketCatalogMap: async () => ({}),
}));
afterEach(() => vi.unstubAllGlobals());

describe("intraday provider requests", () => {
  const t = Math.floor(Date.now() / 1000) - 60;
  it("uses Yahoo intraday bars for US stocks", async () => {
    const fetchMock = vi.fn(async () => Response.json({
      chart: { result: [{ timestamp: [t - 300, t], indicators: { quote: [{ close: [100, 102] }] } }] },
    }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await getMarketIntraday("aapl")).toEqual({ id: "aapl", history: [{ t: t-300, p:100 }, { t, p:102 }] });
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("range=5d&interval=5m"), expect.anything());
    await getMarketIntraday("aapl");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it("converts Iranian gold intraday rial quotes into toman", async () => {
    const fetchMock = vi.fn(async () => Response.json({ t: [t-300, t], c: [10_000_000, 10_100_000] }));
    vi.stubGlobal("fetch", fetchMock);
    expect((await getMarketIntraday("gold18")).history).toEqual([{ t:t-300, p:1_000_000 }, { t, p:1_010_000 }]);
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("resolution=5&"), expect.anything());
  });
  it("uses CoinGecko one-day samples and converts milliseconds", async () => {
    const fetchMock = vi.fn(async () => Response.json({ prices: [[(t-300)*1000, 100], [t*1000, 105]] }));
    vi.stubGlobal("fetch", fetchMock);
    expect((await getMarketIntraday("btc")).history).toEqual([{ t:t-300, p:100 }, { t, p:105 }]);
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("days=1"), expect.anything());
  });
  it("returns no fabricated intraday data for unsupported markets", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect((await getMarketIntraday("daric")).history).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
