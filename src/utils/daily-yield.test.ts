import { describe, expect, it } from "vitest";
import { DAILY_YIELD_DEFAULT_PRINCIPAL, DAILY_YIELD_PLANS, simulateDailyYield } from "./daily-yield";

describe("daily yield catalog and simulator", () => {
  it("lists all 8 plans sorted from highest effective annual rate to lowest", () => {
    expect(DAILY_YIELD_PLANS).toHaveLength(8);
    expect(DAILY_YIELD_PLANS[0].id).toBe("farabi-labkhand");
    for (let i = 1; i < DAILY_YIELD_PLANS.length; i++) {
      expect(DAILY_YIELD_PLANS[i - 1].effectiveRate).toBeGreaterThanOrEqual(DAILY_YIELD_PLANS[i].effectiveRate);
    }
  });

  it("matches the 100M / 42.2% effective annual rate simulation table", () => {
    const sim = simulateDailyYield(DAILY_YIELD_DEFAULT_PRINCIPAL, 42.2);
    expect(sim.monthlyRate).toBeCloseTo(2.977, 2);
    expect(sim.nominalAnnualRate).toBeCloseTo(35.72, 1);
    const byKey = Object.fromEntries(sim.rows.map((row) => [row.key, row]));
    expect(byKey.day.label.fa).toBe("روزانه");
    expect(byKey.month12.label.fa).toBe("سالانه");
    expect(byKey.month1.compoundProfit).toBeCloseTo(2_977_000, -3);
    expect(byKey.month6.compoundTotal).toBeCloseTo(119_248_000, -3);
    expect(byKey.month12.compoundProfit).toBeCloseTo(42_200_000, -3);
    expect(byKey.month12.compoundTotal).toBeCloseTo(142_200_000, -3);
    expect(sim.compoundBonus).toBeGreaterThan(6_400_000);
    const hami = DAILY_YIELD_PLANS.find((p) => p.id === "mofid-hami");
    const snapp = DAILY_YIELD_PLANS.find((p) => p.id === "snapppay-wallet");
    expect(hami?.effectiveRate).toBe(38.99);
    expect(snapp?.effectiveRate).toBe(41);
    expect(snapp?.rateLabel.fa).toBe("۴۱٪");
  });
});
