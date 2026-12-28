"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useApp } from "@/component/providers";
import { ReportSheet } from "@/component/stats/report-sheet";
import { ReportRangeCalendar } from "@/component/stats/report-range-calendar";
import { formatPlainNumber } from "@/utils/format";
import { monthLabel } from "@/utils/jalali";
import { MAX_REPORT_YEAR, MIN_REPORT_YEAR, REPORT_PERIODS, reportContains, reportRange, type ReportDate, type ReportPeriod, type ReportRange } from "@/utils/report-range";

type Step = "period" | "month" | "year" | "month-year" | "custom";

export function ReportDatePicker({ range, today, years, onApply, onClose, onAll, title: initialTitle }: {
  range: ReportRange | null; today: ReportDate; years: number[];
  onApply: (range: ReportRange) => void; onClose: () => void; onAll?: () => void; title?: string;
}) {
  const { dict, locale } = useApp();
  const fa = locale === "fa";
  const anchor = !range || reportContains(range, today) ? today : range.start;
  const [step, setStep] = useState<Step>("period");
  const [draftYear, setDraftYear] = useState(anchor.year);
  const bodyRef = useRef<HTMLDivElement>(null);
  const direction = useRef<1 | -1>(1);
  const Prev = fa ? ChevronRight : ChevronLeft;
  const Next = fa ? ChevronLeft : ChevronRight;
  const labels: Record<ReportPeriod, string> = { day: dict.filterDaily, week: dict.filterWeekly, month: dict.filterMonthly, year: dict.filterYearly, custom: fa ? "بازه دلخواه" : "Custom range" };
  const yearOptions = [...new Set([today.year, range?.start.year ?? today.year, range?.end.year ?? today.year, draftYear, ...years])]
    .filter(year => Number.isInteger(year) && year >= MIN_REPORT_YEAR && year <= MAX_REPORT_YEAR)
    .sort((a, b) => b - a);
  const title = step === "month" ? (fa ? "انتخاب ماه" : "Select month")
    : step === "year" || step === "month-year" ? (fa ? "انتخاب سال" : "Select year")
    : step === "custom" ? labels.custom : initialTitle ?? dict.pickDate;

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (step === "period" && direction.current === 1) return;
    const x = (fa ? -1 : 1) * direction.current * 22;
    bodyRef.current?.animate?.([{ transform: `translateX(${x}px)`, opacity: 0.4 }, { transform: "translateX(0)", opacity: 1 }], { duration: 180, easing: "ease-out" });
  }, [step, fa]);

  function go(next: Step, back = false) {
    direction.current = back ? -1 : 1;
    setStep(next);
  }
  function choosePeriod(period: ReportPeriod) {
    if (period === "day" || period === "week") onApply(reportRange(period, anchor));
    else { setDraftYear(anchor.year); go(period); }
  }
  function chooseYear(year: number) {
    if (step === "month-year") { setDraftYear(year); go("month", true); }
    else onApply(reportRange("year", { year, month: 1, day: 1 }));
  }
  function choice(label: string, active: boolean, action: () => void, key: string | number = label) {
    return <button type="button" key={key} aria-pressed={active} onClick={action} className={`rounded-xl border px-3 py-3 text-center text-sm font-semibold ${active ? "accent-btn border-transparent" : "border-line bg-bg"}`}>{label}</button>;
  }

  return <ReportSheet title={title} closeLabel={dict.cancel} onClose={onClose} rtl={fa}
    backLabel={dict.back} onBack={step === "period" ? undefined : () => go(step === "month-year" ? "month" : "period", true)}>
    <div ref={bodyRef}>
      {step === "period" ? <div className="space-y-2">
        {onAll ? <button type="button" aria-pressed={range === null} onClick={onAll}
          className={`w-full rounded-xl border px-3 py-3 text-start text-sm font-semibold ${range === null ? "accent-btn border-transparent" : "border-line bg-bg"}`}>{dict.allTransactions}</button> : null}
        {REPORT_PERIODS.map(period => <button type="button" key={period} aria-pressed={period === range?.period} onClick={() => choosePeriod(period)}
          className={`flex w-full items-center justify-between rounded-xl border px-3 py-3 text-start text-sm font-semibold ${period === range?.period ? "accent-btn border-transparent" : "border-line bg-bg"}`}>
          {labels[period]}{period === "month" || period === "year" || period === "custom" ? <Next size={16} aria-hidden="true"/> : null}
        </button>)}
      </div> : null}
      {step === "year" || step === "month-year" ? <div className="grid grid-cols-3 gap-2">
        {yearOptions.map(year => choice(formatPlainNumber(year, locale), year === (step === "month-year" ? draftYear : anchor.year), () => chooseYear(year), year))}
      </div> : null}
      {step === "month" ? <>
        <div className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-line bg-bg p-1.5">
          <button type="button" aria-label={fa ? "سال قبل" : "Previous year"} disabled={draftYear <= MIN_REPORT_YEAR} onClick={() => setDraftYear(year => year - 1)} className="flex h-9 w-9 items-center justify-center disabled:opacity-40"><Prev size={18}/></button>
          <button type="button" onClick={() => go("month-year")} className="flex flex-1 items-center justify-center gap-2 text-sm font-semibold" aria-label={`${dict.year} ${formatPlainNumber(draftYear, locale)}`}>{formatPlainNumber(draftYear, locale)}<ChevronDown size={16}/></button>
          <button type="button" aria-label={fa ? "سال بعد" : "Next year"} disabled={draftYear >= MAX_REPORT_YEAR} onClick={() => setDraftYear(year => year + 1)} className="flex h-9 w-9 items-center justify-center disabled:opacity-40"><Next size={18}/></button>
        </div>
        <div className="grid grid-cols-3 gap-2">{Array.from({ length: 12 }, (_, i) => i + 1).map(month =>
          choice(monthLabel(month, locale), range?.period === "month" && range.start.year === draftYear && range.start.month === month, () => onApply(reportRange("month", { year: draftYear, month, day: 1 })), month))}
        </div>
      </> : null}
      {step === "custom" ? <ReportRangeCalendar today={today} anchor={range?.period === "custom" ? range.start : anchor}
        initial={range?.period === "custom" ? range : null} onApply={onApply}/> : null}
    </div>
  </ReportSheet>;
}
