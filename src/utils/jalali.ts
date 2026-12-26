import {
  format,
  getDate,
  getDaysInMonth,
  getMonth,
  getYear,
  newDate,
} from "date-fns-jalali";

export const JALALI_MONTHS_FA = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

export const JALALI_MONTHS_EN = [
  "Farvardin",
  "Ordibehesht",
  "Khordad",
  "Tir",
  "Mordad",
  "Shahrivar",
  "Mehr",
  "Aban",
  "Azar",
  "Dey",
  "Bahman",
  "Esfand",
];

export function getJalaliParts(date = new Date()) {
  return {
    year: getYear(date),
    month: getMonth(date) + 1,
    day: getDate(date),
  };
}

export function jalaliToDate(year: number, month: number, day: number) {
  return newDate(year, month - 1, day, 12, 0, 0, 0);
}

export function daysInJalaliMonth(year: number, month: number) {
  return getDaysInMonth(jalaliToDate(year, month, 1));
}

export function jalaliWeekday(year: number, month: number, day: number) {
  return jalaliToDate(year, month, day).getDay();
}

export function addJalaliDays(year: number, month: number, day: number, delta: number) {
  const date = jalaliToDate(year, month, day);
  date.setDate(date.getDate() + delta);
  return getJalaliParts(date);
}

export function jalaliWeekRange(year: number, month: number, day: number) {
  const daysFromSaturday = (jalaliWeekday(year, month, day) + 1) % 7;
  const start = addJalaliDays(year, month, day, -daysFromSaturday);
  const end = addJalaliDays(start.year, start.month, start.day, 6);
  return { start, end };
}

export function shiftJalaliMonth(year: number, month: number, delta: number) {
  const next = month + delta;
  if (next < 1) return { year: year - 1, month: 12 };
  if (next > 12) return { year: year + 1, month: 1 };
  return { year, month: next };
}

export function addJalaliMonths(
  year: number,
  month: number,
  day: number,
  delta: number,
) {
  let nextYear = year;
  let nextMonth = month + delta;
  while (nextMonth > 12) {
    nextMonth -= 12;
    nextYear += 1;
  }
  while (nextMonth < 1) {
    nextMonth += 12;
    nextYear -= 1;
  }
  return {
    year: nextYear,
    month: nextMonth,
    day: Math.min(day, daysInJalaliMonth(nextYear, nextMonth)),
  };
}

export function formatJalali(date: Date, pattern = "yyyy/MM/dd") {
  return format(date, pattern);
}

export function monthLabel(month: number, locale: "fa" | "en") {
  const list = locale === "fa" ? JALALI_MONTHS_FA : JALALI_MONTHS_EN;
  return list[month - 1] ?? "";
}

export function formatJalaliMonthYear(
  year: number,
  month: number,
  locale: "fa" | "en",
) {
  const yearLabel =
    locale === "fa"
      ? String(year).replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)])
      : String(year);
  return `${monthLabel(month, locale)} ${yearLabel}`;
}
