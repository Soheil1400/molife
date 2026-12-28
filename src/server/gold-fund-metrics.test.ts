import { describe, expect, it, vi } from "vitest";
import { getSilverFundMetrics, premiumFromShakhesban, selectGoldFundMetrics } from "@/server/gold-fund-metrics";

import { loadShakhesbanBoard } from "@/server/markets";
vi.mock("@/server/markets", () => ({ loadShakhesbanBoard: vi.fn() }));

describe("gold fund valuation", () => {
  it("uses the matching trading premium including zero and retains its date", () => {
    const data = selectGoldFundMetrics("عیار", [
      { symbol: "طلا", price_bubble: 5, date: "2026-12-22" },
      { symbol: "عيار", price_bubble: "0", date: "2026-12-21", jalali_date: "1405/09/30" },
    ], [
      { symbol: "صندوق‌های طلا", dollarbase_price: 276000 },
      { symbol: "عیار", dollarbase_price: 280000 },
    ]);
    expect(data.premium).toEqual({ percent: 0, date: "2026-12-21", jalaliDate: "1405/09/30", source: "fundbase" });
    expect(data.impliedDollar).toEqual({ toman: 280000, scope: "fund" });
  });

  it("does not turn a missing premium into zero or a group rate into a fund rate", () => {
    expect(selectGoldFundMetrics("مدال", [
      { symbol: "مدال", price_bubble: null, date: "2026-12-22" },
    ], [
      { symbol: "دلار", dollarbase_price: 290000 },
      { symbol: "صندوق های طلا", dollarbase_price: 276000 },
    ])).toEqual({ premium: null, impliedDollar: { toman: 276000, scope: "group" } });
  });

  it("uses only the matching silver fund NAV without a gold implied dollar rate", async () => {
    vi.mocked(loadShakhesbanBoard).mockResolvedValue([{ quote: { symbol: "نقرابی", final_price: 11000, nav: 10000, final_date: "2026-12-28" } }]);
    const metrics = await getSilverFundMetrics("نقرابی");
    expect(metrics.premium?.percent).toBeCloseTo(10);
    expect(metrics.impliedDollar).toBeNull();
    expect((await getSilverFundMetrics("نقران")).premium).toBeNull();
  });
  it("computes a fallback from the closing price and redemption NAV in matching units", () => {
    const rows = [{ quote: { symbol: "مدال", final_price: 9266, nav: 9167, final_date: "2026-12-22" } }];
    expect(premiumFromShakhesban("مدال", rows)?.percent).toBeCloseTo(1.08, 2);
    expect(premiumFromShakhesban("عیار", rows)).toBeNull();
  });
});
