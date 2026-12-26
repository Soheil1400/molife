import { jalaliToDate } from "@/utils/jalali";

export function jalaliStamp(year: number, month: number, day: number) {
  return year * 10_000 + month * 100 + day;
}

export function daysPastDue(
  tx: { jalaliYear: number; jalaliMonth: number; jalaliDay: number },
  today: { year: number; month: number; day: number },
) {
  const due = jalaliToDate(tx.jalaliYear, tx.jalaliMonth, tx.jalaliDay).getTime();
  const now = jalaliToDate(today.year, today.month, today.day).getTime();
  return Math.max(0, Math.round((now - due) / 86_400_000));
}

export function daysUntilDue(
  tx: { jalaliYear: number; jalaliMonth: number; jalaliDay: number },
  today: { year: number; month: number; day: number },
) {
  const due = jalaliToDate(tx.jalaliYear, tx.jalaliMonth, tx.jalaliDay).getTime();
  const now = jalaliToDate(today.year, today.month, today.day).getTime();
  return Math.max(0, Math.round((due - now) / 86_400_000));
}

export function isPastDue(
  tx: { jalaliYear: number; jalaliMonth: number; jalaliDay: number },
  today: { year: number; month: number; day: number },
) {
  return jalaliStamp(tx.jalaliYear, tx.jalaliMonth, tx.jalaliDay) < jalaliStamp(today.year, today.month, today.day);
}

export function isDueOrPast(
  tx: { jalaliYear: number; jalaliMonth: number; jalaliDay: number },
  today: { year: number; month: number; day: number },
) {
  return jalaliStamp(tx.jalaliYear, tx.jalaliMonth, tx.jalaliDay) <= jalaliStamp(today.year, today.month, today.day);
}
