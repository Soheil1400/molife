"use client";

import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useApp } from "@/component/providers";
import { formatPlainNumber } from "@/utils/format";
import {
  daysInJalaliMonth,
  jalaliWeekday,
  monthLabel,
  shiftJalaliMonth,
} from "@/utils/jalali";

const WEEKDAYS_FA = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
const WEEKDAYS_EN = ["Sa", "Su", "Mo", "Tu", "We", "Th", "Fr"];

export function JalaliCalendar({
  year,
  month,
  day,
  today,
  allowFuture = false,
  onChange,
}: {
  year: number;
  month: number;
  day: number;
  today: { year: number; month: number; day: number };
  allowFuture?: boolean;
  onChange: (next: { year: number; month: number; day: number }) => void;
}) {
  const { dict, locale } = useApp();
  const [viewYear, setViewYear] = useState(year);
  const [viewMonth, setViewMonth] = useState(month);
  const rtl = locale === "fa";
  const PrevIcon = rtl ? ChevronRight : ChevronLeft;
  const NextIcon = rtl ? ChevronLeft : ChevronRight;
  const weekdays = locale === "fa" ? WEEKDAYS_FA : WEEKDAYS_EN;
  const minYear = today.year - 2;
  const maxYear = allowFuture ? today.year + 15 : today.year;

  const cells = useMemo(() => {
    const start = (jalaliWeekday(viewYear, viewMonth, 1) + 1) % 7;
    const count = daysInJalaliMonth(viewYear, viewMonth);
    return [
      ...Array.from({ length: start }, () => null),
      ...Array.from({ length: count }, (_, index) => index + 1),
    ];
  }, [viewMonth, viewYear]);

  const canPrev = viewYear > minYear || (viewYear === minYear && viewMonth > 1);
  const canNext = viewYear < maxYear || (viewYear === maxYear && viewMonth < 12);

  function go(delta: number) {
    const next = shiftJalaliMonth(viewYear, viewMonth, delta);
    if (next.year < minYear || next.year > maxYear) return;
    setViewYear(next.year);
    setViewMonth(next.month);
  }

  return (
    <div className="rounded-2xl border border-line bg-bg p-3">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-lg disabled:opacity-40"
          onClick={() => go(-1)}
          disabled={!canPrev}
          aria-label={dict.prevPeriod}
        >
          <PrevIcon size={18} />
        </button>
        <p className="text-sm font-semibold">
          {monthLabel(viewMonth, locale)} {formatPlainNumber(viewYear, locale)}
        </p>
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-lg disabled:opacity-40"
          onClick={() => go(1)}
          disabled={!canNext}
          aria-label={dict.nextPeriod}
        >
          <NextIcon size={18} />
        </button>
      </div>
      <div className="mb-1 grid grid-cols-7 gap-1">
        {weekdays.map((item) => (
          <span key={item} className="muted py-1 text-center text-[11px]">
            {item}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((item, index) => {
          if (!item) return <span key={`empty-${index}`} />;
          const selected = item === day && viewMonth === month && viewYear === year;
          const isToday =
            item === today.day && viewMonth === today.month && viewYear === today.year;
          return (
            <button
              key={item}
              type="button"
              className={`h-9 rounded-lg text-sm ${
                selected
                  ? "accent-btn font-semibold"
                  : isToday
                    ? "border border-line font-semibold"
                    : ""
              }`}
              onClick={() => onChange({ year: viewYear, month: viewMonth, day: item })}
            >
              {formatPlainNumber(item, locale)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function JalaliDateField({
  year,
  month,
  day,
  today,
  onChange,
  className,
  label,
  compact = false,
  allowFuture = false,
  onOpenChange,
  onOpen,
}: {
  year: number;
  month: number;
  day: number;
  today: { year: number; month: number; day: number };
  onChange: (next: { year: number; month: number; day: number }) => void;
  className?: string;
  label?: string;
  compact?: boolean;
  allowFuture?: boolean;
  onOpenChange?: (open: boolean) => void;
  onOpen?: () => void;
}) {
  const { dict, locale } = useApp();
  const [open, setOpen] = useState(false);

  function openCalendar() {
    if (onOpen) {
      onOpen();
      return;
    }
    const next = !open;
    setOpen(next);
    onOpenChange?.(next);
  }

  return (
    <div className={className}>
      <span className="mb-2 flex items-center gap-2 text-sm muted">
        <CalendarDays size={16} /> {label ?? dict.date}
      </span>
      <button
        type="button"
        className="flex w-full items-center justify-between rounded-2xl border border-line bg-bg px-4 py-3 text-start"
        onClick={openCalendar}
        aria-expanded={onOpen ? undefined : open}
      >
        <span className="truncate font-semibold">
          {formatPlainNumber(day, locale)} {monthLabel(month, locale)}
          {compact ? "" : ` ${formatPlainNumber(year, locale)}`}
        </span>
        <CalendarDays size={16} className="muted shrink-0" />
      </button>
      {open && !onOpen ? (
        <div className="mt-2">
          <JalaliCalendar
            year={year}
            month={month}
            day={day}
            today={today}
            allowFuture={allowFuture}
            onChange={(next) => {
              onChange(next);
              setOpen(false);
              onOpenChange?.(false);
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
