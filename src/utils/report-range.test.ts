import { describe, it, expect } from "vitest";
import { jalaliWeekday } from "@/utils/jalali";
import { parseReportDate, parseReportRange, reportBuckets, reportContains, reportDayCount, reportRange, shiftReportRange } from "./report-range";
describe("Jalali report ranges", () => {
  it("uses Saturday-Friday and navigates across the Jalali year boundary", () => {
    const week = reportRange("week", { year: 1405, month: 1, day: 1 });
    expect(jalaliWeekday(week.start.year, week.start.month, week.start.day)).toBe(6);
    expect(reportDayCount(week.start, week.end)).toBe(7);
    const month = reportRange("month", { year: 1405, month: 1, day: 5 });
    expect(shiftReportRange(month, -1).start).toEqual({ year: 1404, month: 12, day: 1 });
    expect(shiftReportRange(shiftReportRange(month, -1), 1)).toEqual(month);
  });
  it("accepts Persian digits and rejects invalid dates/periods", () => {
    expect(parseReportDate("۱۴۰۵/۰۱/۳۱")).toEqual({year: 1405,month: 1,day: 31});
    expect(parseReportDate("1405/07/31")).toBeNull();
    expect(parseReportRange("month", "1405/01/02", "1405/01/31")).toBeNull();
    expect(parseReportRange("custom", "1405/02/01", "1405/01/01")).toBeNull();
  });
  it("partitions every month without missing/duplicating dates", () => {
    const range = reportRange("month", { year: 1405, month: 1, day: 3 });
    const buckets = reportBuckets(range, "fa");
    expect(buckets).toHaveLength(5);
    expect(buckets.reduce((n,b) => n + reportDayCount(b.start,b.end),0)).toBe(31);
    for (let day=1;day<=31;day++) expect(buckets.filter(b=>reportContains(b,{year:1405,month:1,day}))).toHaveLength(1);
    expect(reportBuckets(reportRange("year", range.start), "fa")).toHaveLength(12);
  });
  it("auto-groups custom range and shifts by the same number of calendar days", () => {
    const range = parseReportRange("custom", "1405/01/20", "1405/03/01")!;
    const prior = shiftReportRange(range,-1);
    expect(reportDayCount(prior.start,prior.end)).toBe(reportDayCount(range.start,range.end));
    expect(shiftReportRange(prior,1)).toEqual(range);
    expect(reportBuckets(range,"fa").reduce((sum,b)=>sum+reportDayCount(b.start,b.end),0)).toBe(reportDayCount(range.start,range.end));
  });
});
