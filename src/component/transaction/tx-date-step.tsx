"use client";

import { JalaliCalendar } from "@/component/jalali-date-field";
import type { JalaliDate } from "@/model/installment";

export function TxDateStep({
  year,
  month,
  day,
  today,
  onPick,
}: {
  year: number;
  month: number;
  day: number;
  today: JalaliDate;
  onPick: (next: JalaliDate) => void;
}) {
  return (
    <JalaliCalendar
      year={year}
      month={month}
      day={day}
      today={today}
      onChange={onPick}
    />
  );
}
