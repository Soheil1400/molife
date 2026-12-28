import { addJalaliDays, addJalaliMonths, daysInJalaliMonth, jalaliToDate, jalaliWeekRange, monthLabel } from "@/utils/jalali";
import { toLatinDigits, toLocaleDigits, formatPlainNumber } from "@/utils/format";

export type ReportDate = { year: number; month: number; day: number };
export type ReportPeriod = "day" | "week" | "month" | "year" | "custom";
export type ReportRange = { period: ReportPeriod; start: ReportDate; end: ReportDate };
export const REPORT_PERIODS: ReportPeriod[] = ["day", "week", "month", "year", "custom"];
export const MAX_REPORT_DAYS = 3660;
export const MIN_REPORT_YEAR = 1200;
export const MAX_REPORT_YEAR = 1700;

export function reportDateKey(date: ReportDate) {
  return date.year * 10000 + date.month * 100 + date.day;
}
export function reportTxDate(tx: { jalaliYear: number; jalaliMonth: number; jalaliDay: number }): ReportDate {
  return { year: tx.jalaliYear, month: tx.jalaliMonth, day: tx.jalaliDay };
}
export function reportDateText(date: ReportDate, locale: "fa" | "en" = "en") {
  return toLocaleDigits(`${String(date.year).padStart(4, "0")}/${String(date.month).padStart(2, "0")}/${String(date.day).padStart(2, "0")}`, locale);
}
export function parseReportDate(value: string | null): ReportDate | null {
  const match = toLatinDigits(value ?? "").trim().match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/);
  if (!match) return null;
  const [, y, m, d] = match;
  const year = Number(y), month = Number(m), day = Number(d);
  if (year < MIN_REPORT_YEAR || year > MAX_REPORT_YEAR || month < 1 || month > 12 || day < 1 || day > daysInJalaliMonth(year, month)) return null;
  return { year, month, day };
}
function shiftDay(date: ReportDate, delta: number) {
  return addJalaliDays(date.year, date.month, date.day, delta);
}
export function reportDayCount(start: ReportDate, end: ReportDate) {
  // Local-calendar noon dates can span DST changes; rounding counts calendar days.
  return Math.round((jalaliToDate(end.year, end.month, end.day).getTime() - jalaliToDate(start.year, start.month, start.day).getTime()) / 86400000) + 1;
}
export function validReportRange(start: ReportDate, end: ReportDate) {
  const days = reportDayCount(start, end);
  return days >= 1 && days <= MAX_REPORT_DAYS;
}
export function reportRange(period: Exclude<ReportPeriod, "custom">, anchor: ReportDate): ReportRange {
  if (period === "day") return { period, start: anchor, end: anchor };
  if (period === "week") return { period, ...jalaliWeekRange(anchor.year, anchor.month, anchor.day) };
  const month = period === "year" ? 1 : anchor.month;
  const endMonth = period === "year" ? 12 : anchor.month;
  return { period, start: { year: anchor.year, month, day: 1 }, end: { year: anchor.year, month: endMonth, day: daysInJalaliMonth(anchor.year, endMonth) } };
}
export function shiftReportRange(range: ReportRange, direction: -1 | 1): ReportRange {
  if (range.period === "custom") {
    const delta = reportDayCount(range.start, range.end) * direction;
    return { period: "custom", start: shiftDay(range.start, delta), end: shiftDay(range.end, delta) };
  }
  const anchor = range.period === "month" || range.period === "year"
    ? addJalaliMonths(range.start.year, range.start.month, 1, direction * (range.period === "year" ? 12 : 1))
    : shiftDay(range.start, direction * (range.period === "week" ? 7 : 1));
  return reportRange(range.period, anchor);
}
export function parseReportRange(period: string | null, from: string | null, to: string | null): ReportRange | null {
  if (!REPORT_PERIODS.includes(period as ReportPeriod)) return null;
  const start = parseReportDate(from), end = parseReportDate(to);
  if (!start || !end || !validReportRange(start, end)) return null;
  if (period === "custom") return { period, start, end };
  const range = reportRange(period as Exclude<ReportPeriod, "custom">, start);
  return reportDateKey(range.start) === reportDateKey(start) && reportDateKey(range.end) === reportDateKey(end) ? range : null;
}
export function reportContains(range: Pick<ReportRange, "start" | "end">, date: ReportDate) {
  const key = reportDateKey(date);
  return key >= reportDateKey(range.start) && key <= reportDateKey(range.end);
}
export function reportRangeLabel(range: ReportRange, locale: "fa" | "en") {
  const { start, end, period } = range;
  if (period === "year") return formatPlainNumber(start.year, locale);
  if (period === "month") return `${monthLabel(start.month, locale)} ${formatPlainNumber(start.year, locale)}`;
  if (period === "day") return `${formatPlainNumber(start.day, locale)} ${monthLabel(start.month, locale)} ${formatPlainNumber(start.year, locale)}`;
  return `${reportDateText(start, locale)} – ${reportDateText(end, locale)}`;
}
export type ReportBucket = { id: string; start: ReportDate; end: ReportDate; label: string };
export function reportBuckets(range: ReportRange, locale: "fa" | "en"): ReportBucket[] {
  const days = reportDayCount(range.start, range.end);
  const grouping = range.period === "year" ? "month" : range.period === "month" ? "monthWeek"
    : days <= 14 ? "day" : days <= 70 ? "week" : days <= 730 ? "month" : "year";
  const result: ReportBucket[] = [];
  let start = range.start;
  while (reportDateKey(start) <= reportDateKey(range.end)) {
    let end = grouping === "year" ? { year: start.year, month: 12, day: daysInJalaliMonth(start.year, 12) }
      : grouping === "month" ? { year: start.year, month: start.month, day: daysInJalaliMonth(start.year, start.month) }
      : grouping === "week" ? jalaliWeekRange(start.year, start.month, start.day).end
      : shiftDay(start, grouping === "monthWeek" ? 6 : 0);
    if (reportDateKey(end) > reportDateKey(range.end)) end = range.end;
    const short = (date: ReportDate) => toLocaleDigits(`${date.month}/${date.day}`, locale);
    const label = grouping === "year" ? formatPlainNumber(start.year, locale)
      : grouping === "month" ? (start.year === range.end.year && range.start.year === range.end.year ? monthLabel(start.month, locale) : `${monthLabel(start.month, locale)} ${formatPlainNumber(start.year, locale)}`)
      : grouping === "day" ? (range.period === "week" ? monthLabel(start.month, locale) + " " + formatPlainNumber(start.day, locale) : short(start))
      : start.month === end.month && start.year === end.year ? toLocaleDigits(`${start.day}–${end.day}`, locale) : `${short(start)}–${short(end)}`;
    result.push({ id: String(reportDateKey(start)), start, end, label });
    start = shiftDay(end, 1);
  }
  return result;
}
