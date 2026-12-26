import { afterEach, describe, expect, it, vi } from "vitest";
import { getMarketQuotes } from "@/server/markets";

vi.mock("@/server/market-catalog", () => ({
  getMarketCatalogMap: async () => ({ gf_ayar: { id: "gf_ayar", fa: "عیار", en: "Ayar", category: "goldFunds", unit: "toman", logo: "" } }),
}));
afterEach(() => vi.unstubAllGlobals());

describe("exchange quote snapshots", () => {
  it("carries metrics through the public quote and keeps the last snapshot on a connection failure", async () => {
    const fetchMock = vi.fn(async () => Response.json({
      marketwatch: [{ insID: "IRTKAYAR0001", lva: "عیار", pdv: 1031, pcl: 1002, qtj: 10000, qtc: 10310000 }],
    }));
    vi.stubGlobal("fetch", fetchMock);
    const [fresh] = await getMarketQuotes(["gf_ayar"], { fresh: true });
    expect(fresh).toEqual(expect.objectContaining({
      stale: false,
      price: 103.1,
      iranTrading: { lastPrice: 103.1, closingPrice: 100.2, volume: 10000, value: 1031000, pe: null },
    }));
    const realDate = Date.now;
    const early = vi.spyOn(Date, "now").mockImplementation(() => realDate() + 3_000);
    try {
      const [cached] = await getMarketQuotes(["gf_ayar"], { fresh: true });
      expect(cached.stale).toBe(false);
      expect(cached.price).toBe(fresh.price);
    } finally { early.mockRestore(); }
    const spy = vi.spyOn(Date, "now").mockImplementation(() => realDate() + 16_000);
    fetchMock.mockRejectedValue(new Error("offline"));
    try {
      const [stale] = await getMarketQuotes(["gf_ayar"], { fresh: true });
      expect(stale.stale).toBe(true);
      expect(stale.iranTrading).toEqual(fresh.iranTrading);
    } finally { spy.mockRestore(); }
  });
});
