export function jalaliStamp(year: number, month: number, day: number) {
  return year * 10_000 + month * 100 + day;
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
