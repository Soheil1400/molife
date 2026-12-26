import { daysInJalaliMonth, jalaliToDate, jalaliWeekRange } from "@/utils/jalali";

export type AccountTxRangeKey = "all" | "day" | "week" | "month" | "year" | "custom";

export type JalaliParts = { year: number; month: number; day: number };

function startOfJalaliDay(parts: JalaliParts) {
  const date = jalaliToDate(parts.year, parts.month, parts.day);
  date.setHours(0, 0, 0, 0);
  return date;
}

function endOfJalaliDay(parts: JalaliParts) {
  const date = jalaliToDate(parts.year, parts.month, parts.day);
  date.setHours(23, 59, 59, 999);
  return date;
}

function jalaliKey(parts: JalaliParts) {
  return parts.year * 10000 + parts.month * 100 + parts.day;
}

export function parseJalaliQuery(year: string | null, month: string | null, day: string | null) {
  const parsedYear = Number(year);
  const parsedMonth = Number(month);
  const parsedDay = Number(day);
  if (
    !Number.isFinite(parsedYear) ||
    !Number.isFinite(parsedMonth) ||
    !Number.isFinite(parsedDay) ||
    parsedYear < 1 ||
    parsedMonth < 1 ||
    parsedMonth > 12 ||
    parsedDay < 1
  ) {
    return null;
  }
  return { year: parsedYear, month: parsedMonth, day: parsedDay };
}

export function resolveAccountTxRange(
  range: string | null,
  today: JalaliParts,
  custom?: { from?: JalaliParts | null; to?: JalaliParts | null },
) {
  if (!range || range === "all") return null;
  if (range === "day") return { gte: startOfJalaliDay(today), lte: endOfJalaliDay(today) };
  if (range === "week") {
    const week = jalaliWeekRange(today.year, today.month, today.day);
    return { gte: startOfJalaliDay(week.start), lte: endOfJalaliDay(week.end) };
  }
  if (range === "month") {
    return {
      gte: startOfJalaliDay({ year: today.year, month: today.month, day: 1 }),
      lte: endOfJalaliDay({
        year: today.year,
        month: today.month,
        day: daysInJalaliMonth(today.year, today.month),
      }),
    };
  }
  if (range === "year") {
    return {
      gte: startOfJalaliDay({ year: today.year, month: 1, day: 1 }),
      lte: endOfJalaliDay({ year: today.year, month: 12, day: daysInJalaliMonth(today.year, 12) }),
    };
  }
  if (range === "custom" && custom?.from && custom?.to) {
    const start = jalaliKey(custom.from) <= jalaliKey(custom.to) ? custom.from : custom.to;
    const end = jalaliKey(custom.from) <= jalaliKey(custom.to) ? custom.to : custom.from;
    return { gte: startOfJalaliDay(start), lte: endOfJalaliDay(end) };
  }
  return null;
}
