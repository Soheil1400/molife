import { describe, expect, it } from "vitest";
import { MARKET_RANGES, marketHistoryRange } from "@/utils/market-history";

describe("market chart period regression", () => {
  it("keeps only the four original chart periods", () => {
    expect(MARKET_RANGES).toEqual({ month: 30, quarter: 90, half: 180, year: 365 });
  });
  it("preserves monthly and yearly range calculation", () => {
    const day = 86400;
    const history = [{ t: day, p: 10 }, { t: 336*day, p: 20 }, { t: 366*day, p: 30 }];
    expect(marketHistoryRange(history, "month")).toEqual(history.slice(1));
    expect(marketHistoryRange(history, "year")).toEqual(history);
  });
});
