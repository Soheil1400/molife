import { afterEach, describe, expect, it, vi } from "vitest";
import { loadShakhesbanBoard, loadTsetmcMarketWatchRows } from "@/server/markets";
vi.mock("@/server/market-catalog", () => ({ getMarketCatalogMap: vi.fn() }));
afterEach(() => vi.unstubAllGlobals());

describe("Iran market provider resilience", () => {
  it("handles capped pages, nested responses and a partial page failure without discarding successful rows", async () => {
    const fetchMock = vi.fn(async (url: string) => {
      const offset = Number(new URL(url).searchParams.get("offset"));
      if (offset === 0) return Response.json({ data: { rows: [{ quote: { symbol: "A" } }, { quote: { symbol: "B" } }], total: 6 } });
      if (offset === 2) return Response.json({ error: "temporary" }, { status: 503 });
      if (offset === 4) return Response.json({ rows: [{ symbol: "E" }, { symbol: "F" }], total: 6 });
      throw new Error("Incorrect offset");
    });
    vi.stubGlobal("fetch", fetchMock);
    const rows = await loadShakhesbanBoard("stock");
    expect(rows.map(row => row.quote?.symbol)).toEqual(["A", "B", "E", "F"]);
    expect(fetchMock.mock.calls.map(([url]) => Number(new URL(url).searchParams.get("offset")))).toEqual([0,2,4]);
  });
  it("deduplicates concurrent exchange requests and uses browser-compatible headers", async () => {
    const fetchMock = vi.fn(async () => Response.json({ marketwatch: [{ insID: "IRO1FOLD0001" }] }));
    vi.stubGlobal("fetch", fetchMock);
    const [left, right] = await Promise.all([loadTsetmcMarketWatchRows(), loadTsetmcMarketWatchRows()]);
    expect(left).toEqual(right);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("GetMarketWatch"), expect.objectContaining({ headers: expect.objectContaining({ "User-Agent": expect.stringContaining("Chrome") }) }));
  });
});
