import { describe, expect, it } from "vitest";
import {
  addJalaliMonths,
  daysInJalaliMonth,
  getJalaliParts,
  jalaliToDate,
  jalaliWeekRange,
  formatJalaliMonthYear,
  monthLabel,
  shiftJalaliMonth,
} from "@/utils/jalali";

describe("jalali", () => {
  it("round-trips a Jalali date", () => {
    const date = jalaliToDate(1405, 10, 1);
    expect(getJalaliParts(date)).toEqual({ year: 1405, month: 10, day: 1 });
  });

  it("knows month lengths including leap Esfand", () => {
    expect(daysInJalaliMonth(1403, 12)).toBe(30);
    expect(daysInJalaliMonth(1404, 12)).toBe(29);
    expect(daysInJalaliMonth(1405, 1)).toBe(31);
  });

  it("shifts and adds months, clamping the day", () => {
    expect(shiftJalaliMonth(1405, 1, -1)).toEqual({ year: 1404, month: 12 });
    expect(shiftJalaliMonth(1405, 12, 1)).toEqual({ year: 1406, month: 1 });
    expect(addJalaliMonths(1404, 12, 30, 1)).toEqual({
      year: 1405,
      month: 1,
      day: 30,
    });
    expect(addJalaliMonths(1403, 12, 30, 1)).toEqual({
      year: 1404,
      month: 1,
      day: 30,
    });
    expect(addJalaliMonths(1404, 11, 30, 1).day).toBe(29);
  });

  it("formats month and year", () => {
    expect(formatJalaliMonthYear(1405, 11, "fa")).toBe("بهمن ۱۴۰۵");
    expect(formatJalaliMonthYear(1405, 11, "en")).toBe("Bahman 1405");
  });

  it("returns month labels", () => {
    expect(monthLabel(10, "fa")).toBe("دی");
    expect(monthLabel(1, "en")).toBe("Farvardin");
  });

  it("builds a Saturday-to-Friday Jalali week", () => {
    expect(jalaliWeekRange(1405, 10, 5)).toEqual({
      start: { year: 1405, month: 10, day: 5 },
      end: { year: 1405, month: 10, day: 11 },
    });
    expect(jalaliWeekRange(1405, 10, 8)).toEqual({
      start: { year: 1405, month: 10, day: 5 },
      end: { year: 1405, month: 10, day: 11 },
    });
  });
});
