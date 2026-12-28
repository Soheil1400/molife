"use client";

import { useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useApp } from "@/component/providers";
import { formatPlainNumber } from "@/utils/format";
import { daysInJalaliMonth, jalaliWeekday, monthLabel, shiftJalaliMonth } from "@/utils/jalali";
import { MAX_REPORT_YEAR, MIN_REPORT_YEAR, reportDateKey, reportDateText, validReportRange, type ReportDate, type ReportRange } from "@/utils/report-range";

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);
const YEARS = Array.from({ length: MAX_REPORT_YEAR - MIN_REPORT_YEAR + 1 }, (_, i) => MAX_REPORT_YEAR - i);
const WEEKDAYS_FA = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
const WEEKDAYS_EN = ["Sa", "Su", "Mo", "Tu", "We", "Th", "Fr"];

export function ReportRangeCalendar({ anchor, today, initial, onApply }: {
  anchor: ReportDate;
  today: ReportDate;
  initial: ReportRange | null;
  onApply: (range: ReportRange) => void;
}) {
  const { dict, locale } = useApp();
  const fa = locale === "fa";
  const [view, setView] = useState({ year: anchor.year, month: anchor.month });
  const [start, setStart] = useState<ReportDate | null>(initial?.start ?? null);
  const [end, setEnd] = useState<ReportDate | null>(initial?.end ?? null);
  const startKey = start ? reportDateKey(start) : null;
  const endKey = end ? reportDateKey(end) : null;
  const valid = Boolean(start && end && validReportRange(start, end));
  const invalid = Boolean(start && end && !valid);
  const offset = (jalaliWeekday(view.year, view.month, 1) + 1) % 7;
  const count = daysInJalaliMonth(view.year, view.month);
  const canPrev = view.year > MIN_REPORT_YEAR || view.month > 1;
  const canNext = view.year < MAX_REPORT_YEAR || view.month < 12;
  const Prev = fa ? ChevronRight : ChevronLeft;
  const Next = fa ? ChevronLeft : ChevronRight;

  function pick(date: ReportDate) {
    if (!start || end) { setStart(date); setEnd(null); return; }
    // Selecting an earlier second day simply orders the two endpoints.
    if (reportDateKey(date) < reportDateKey(start)) { setEnd(start); setStart(date); }
    else setEnd(date);
  }

  return <div className="space-y-3">
    <div className="grid grid-cols-2 gap-2">
      {([[dict.fromDate, start], [dict.toDate, end]] as const).map(([label, date]) =>
        <div key={label} className="rounded-xl border border-line bg-bg p-2.5 text-center">
          <p className="muted text-xs">{label}</p>
          <p dir="ltr" className="mt-1 text-sm font-semibold" aria-label={label}>{date ? reportDateText(date, locale) : "—"}</p>
        </div>)}
    </div>
    <p className="muted text-xs" aria-live="polite">
      {!start ? (fa ? "روز شروع را انتخاب کنید" : "Choose the start date")
        : !end ? (fa ? "روز پایان را انتخاب کنید" : "Choose the end date")
        : (fa ? "برای انتخاب بازه جدید، روز دیگری را لمس کنید." : "Select another day to start a new range.")}
    </p>
    <div className="rounded-xl border border-line bg-bg p-2.5">
      <div className="mb-3 flex items-center gap-1">
        <button type="button" className="flex h-9 w-8 shrink-0 items-center justify-center disabled:opacity-40"
          disabled={!canPrev} onClick={() => setView(shiftJalaliMonth(view.year, view.month, -1))} aria-label={dict.prevPeriod}><Prev size={18}/></button>
        <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(78px,32%)] gap-1">
          <div className="relative flex h-9 min-w-0 items-center justify-center rounded-lg border border-line bg-card focus-within:ring-2 focus-within:ring-accent">
            <span aria-hidden="true" className="w-full truncate px-5 text-center text-xs font-semibold">{monthLabel(view.month, locale)}</span>
            <ChevronDown size={14} aria-hidden="true" className="pointer-events-none absolute end-1.5 muted" />
            <select aria-label={dict.month} value={view.month} onChange={event => setView(current => ({ ...current, month: Number(event.target.value) }))} className="absolute inset-0 h-full w-full opacity-0">
              {MONTHS.map(month => <option key={month} value={month}>{monthLabel(month, locale)}</option>)}
            </select>
          </div>
          <div className="relative flex h-9 min-w-0 items-center justify-center rounded-lg border border-line bg-card focus-within:ring-2 focus-within:ring-accent">
            <span aria-hidden="true" className="w-full truncate px-4 text-center text-xs font-semibold">{formatPlainNumber(view.year, locale)}</span>
            <ChevronDown size={14} aria-hidden="true" className="pointer-events-none absolute end-1.5 muted" />
            <select aria-label={dict.year} value={view.year} onChange={event => setView(current => ({ ...current, year: Number(event.target.value) }))} className="absolute inset-0 h-full w-full opacity-0">
              {YEARS.map(year => <option key={year} value={year}>{formatPlainNumber(year, locale)}</option>)}
            </select>
          </div>
        </div>
        <button type="button" className="flex h-9 w-8 shrink-0 items-center justify-center disabled:opacity-40"
          disabled={!canNext} onClick={() => setView(shiftJalaliMonth(view.year, view.month, 1))} aria-label={dict.nextPeriod}><Next size={18}/></button>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {(fa ? WEEKDAYS_FA : WEEKDAYS_EN).map(day => <span key={day} className="muted py-1 text-center text-xs">{day}</span>)}
        {Array.from({ length: offset }, (_, i) => <span key={`blank-${i}`} />)}
        {Array.from({ length: count }, (_, i) => {
          const date = { ...view, day: i + 1 };
          const key = reportDateKey(date);
          const endpoint = key === startKey || key === endKey;
          const between = startKey !== null && endKey !== null && key > startKey && key < endKey;
          const isToday = key === reportDateKey(today);
          return <button type="button" key={key} aria-label={reportDateText(date, locale)} aria-pressed={endpoint || between} aria-current={isToday ? "date" : undefined}
            className={`h-9 min-w-0 rounded-lg text-sm ${endpoint ? "accent-btn font-bold" : between ? "bg-accent/20 font-semibold" : isToday ? "border border-line font-semibold" : ""}`}
            onClick={() => pick(date)}>{formatPlainNumber(date.day, locale)}</button>;
        })}
      </div>
    </div>
    {invalid ? <p role="alert" className="text-xs text-danger">{fa ? "بازه باید حداکثر ده سال باشد." : "The range must not exceed ten years."}</p> : null}
    <button type="button" disabled={!valid} className="accent-btn w-full rounded-xl py-3 text-sm font-semibold disabled:opacity-40"
      onClick={() => { if (start && end && valid) onApply({ period: "custom", start, end }); }}>{fa ? "اعمال بازه" : "Apply range"}</button>
  </div>;
}
