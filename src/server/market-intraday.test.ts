import { afterEach, describe, expect, it, vi } from "vitest";
import { getMarketReturns } from "./market-returns";

vi.mock("@/server/market-catalog", () => ({
  isKnownMarketId: async (id: string) => id === "aapl",
  getMarketCatalogMap: async () => ({}),
}));
afterEach(() => vi.unstubAllGlobals());

describe("market history provider regression", () => {
  it("requests only the original year of daily closing bars for the four longer ranges", async () => {
    const day = 86400;
    const t = Math.floor(Date.now() / 1000 / day) * day;
    const fetchMock = vi.fn(async () => Response.json({
      chart: { result: [{ timestamp: [t - 365*day, t - 30*day, t], indicators: { quote: [{ close: [50, 80, 100] }] } }] },
    }));
    vi.stubGlobal("fetch", fetchMock);
    const data = await getMarketReturns("aapl");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("range=1y&interval=1d"), expect.anything());
    expect(data.month).toBe(25);
    expect(data.year).toBe(100);
    expect(data).not.toHaveProperty("day");
  });
});
