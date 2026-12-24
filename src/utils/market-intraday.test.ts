import { describe, expect, it } from "vitest";
import { normalizeIntradayHistory, marketHistoryChange } from "@/utils/market-history";

describe("daily chart timestamps", () => {
  it("preserves intraday points, filters duplicates/invalid and prior days", () => {
    const t = Date.parse("2026-12-24T18:00:00Z") / 1000;
    const points = normalizeIntradayHistory([
      { t: t - 86400, p: 10 },
      { t: t - 600, p: 100 },
      { t, p: 110 },
      { t: t - 600, p: 105 },
      { t: t - 300, p: 0 },
      { t: t + 60, p: 999 },
    ], t);
    expect(points).toEqual([{ t: t - 600, p: 105 }, { t, p: 110 }]);
    expect(marketHistoryChange(points)).toBeCloseTo(100 * 5 / 105);
  });
  it("does not construct a daily chart from daily closes or single data points", () => {
    const t = Date.now() / 1000 - 10;
    expect(normalizeIntradayHistory([{ t: t-86400, p: 1 }, { t, p: 2 }])).toEqual([]);
    expect(normalizeIntradayHistory([{ t, p: 2 }])).toEqual([]);
  });
});
