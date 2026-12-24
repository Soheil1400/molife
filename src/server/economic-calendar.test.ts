import { describe, expect, it } from "vitest";
import {
  eventInMonth,
  isImportantUsEvent,
  monthBounds,
  parseEconomicCalendar,
} from "@/server/economic-calendar";

describe("US economic calendar", () => {
  it("covers the current Gregorian month in Tehran", () => {
    expect(monthBounds(new Date("2026-12-24T08:00:00Z"))).toEqual({
      start: new Date("2026-11-30T20:30:00.000Z"),
      end: new Date("2026-12-31T20:29:59.000Z"),
      key: "2026-12",
    });
    expect(eventInMonth("2026-12-01T15:00:00.000Z", "2026-12")).toBe(true);
    expect(eventInMonth("2026-11-30T20:00:00.000Z", "2026-12")).toBe(false);
    expect(eventInMonth("2027-01-05T15:00:00.000Z", "2026-12")).toBe(false);
  });

  it("keeps high-impact releases and selected market movers", () => {
    expect(isImportantUsEvent("Non Farm Payrolls", 1)).toBe(true);
    expect(isImportantUsEvent("Inflation Rate YoY", 1)).toBe(true);
    expect(isImportantUsEvent("Initial Jobless Claims", 0)).toBe(true);
    expect(isImportantUsEvent("Average Hourly Earnings MoM", 0)).toBe(true);
    expect(isImportantUsEvent("ADP Employment Change Weekly", 0)).toBe(false);
    expect(isImportantUsEvent("Existing Home Sales", 1)).toBe(false);
    expect(isImportantUsEvent("Redbook YoY", -1)).toBe(false);
  });

  it("parses previous, forecast, actual, and pending releases", () => {
    const events = parseEconomicCalendar({
      result: [
        {
          id: "nfp",
          title: "Non Farm Payrolls",
          period: "Nov. 2026",
          date: "2026-12-04T13:30:00Z",
          importance: 1,
          actual: -6,
          forecast: 90,
          previous: 144,
          unit: "",
          scale: "K",
        },
        {
          id: "claims",
          title: "Initial Jobless Claims",
          period: "w/e Dec. 26",
          date: "2026-12-31T13:30:00Z",
          importance: 0,
          actual: null,
          forecast: 190,
          previous: 181,
          unit: "",
          scale: "K",
        },
        {
          id: "noise",
          title: "Redbook YoY",
          date: "2026-12-01T13:55:00Z",
          importance: -1,
          actual: 13,
          previous: 11.3,
        },
      ],
    });

    expect(events).toHaveLength(2);
    expect(events[0]).toMatchObject({
      title: "Non Farm Payrolls",
      titleFa: "اشتغال غیرکشاورزی (NFP)",
      importance: 1,
      actual: { value: -6, scale: "K" },
      forecast: { value: 90, scale: "K" },
      previous: { value: 144, scale: "K" },
    });
    expect(events[1]?.actual).toBeNull();
    expect(events[1]?.forecast).toEqual({ value: 190, unit: null, scale: "K" });
  });
});
