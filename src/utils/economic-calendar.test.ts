import { describe, expect, it } from "vitest";
import type { EconomicCalendarEvent } from "@/model/economic-calendar";
import {
  actualTone,
  awaitingRelease,
  impactLevel,
  nextCalendarPollMs,
} from "@/utils/economic-calendar";

const pending = (at: string): EconomicCalendarEvent => ({
  id: "claims",
  title: "Initial Jobless Claims",
  titleFa: "مدعیان بیمه بیکاری",
  period: null,
  at,
  importance: 0,
  previous: null,
  forecast: { value: 190, unit: null, scale: "K" },
  actual: null,
});

describe("economic calendar presentation", () => {
  it("colors actuals against the forecast", () => {
    expect(actualTone("Non Farm Payrolls", -6, 90)).toBe("worse");
    expect(actualTone("Unemployment Rate", 4, 4.1)).toBe("better");
    expect(actualTone("Initial Jobless Claims", 181, 195)).toBe("better");
    expect(actualTone("Inflation Rate YoY", 3.7, 3.7)).toBe("same");
    expect(actualTone("Retail Sales MoM", 0.2, null)).toBeNull();
  });

  it("maps TradingView importance to badges", () => {
    expect(impactLevel(1)).toBe("high");
    expect(impactLevel(0)).toBe("medium");
    expect(impactLevel(-1)).toBeNull();
  });

  it("polls only until three minutes after release", () => {
    const at = "2026-12-31T13:30:00.000Z";
    const release = Date.parse(at);
    expect(awaitingRelease(pending(at), release + 30_000)).toBe(true);
    expect(awaitingRelease(pending(at), release + 3 * 60_000 + 1)).toBe(false);
    expect(nextCalendarPollMs([pending(at)], release + 20_000)).toBe(10_000);
    expect(nextCalendarPollMs([{ ...pending(at), actual: { value: 188, unit: null, scale: "K" } }], release + 20_000)).toBe(false);
  });
});
