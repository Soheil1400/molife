"use client";

import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useApp } from "@/component/providers";
import { reportRangeLabel, shiftReportRange, type ReportPeriod, type ReportRange } from "@/utils/report-range";

export function ReportDateNavigator({ range, onOpen, onChange }: {
  range: ReportRange | null; onOpen: () => void; onChange: (range: ReportRange) => void;
}) {
  const { dict, locale } = useApp();
  const fa = locale === "fa";
  const labels: Record<ReportPeriod, string> = {
    day: dict.filterDaily, week: dict.filterWeekly, month: dict.filterMonthly,
    year: dict.filterYearly, custom: fa ? "بازه دلخواه" : "Custom range",
  };
  return <div className="card mb-3 flex items-center gap-1 p-1.5">
    <button type="button" disabled={!range} className="flex h-10 w-10 shrink-0 items-center justify-center disabled:opacity-40"
      onClick={() => { if (range) onChange(shiftReportRange(range, -1)); }} aria-label={dict.prevPeriod}>
      {fa ? <ChevronRight size={19} /> : <ChevronLeft size={19} />}
    </button>
    <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-lg bg-bg p-2 text-center" aria-haspopup="dialog">
      <CalendarDays size={16} className="shrink-0" />
      {range ? <span className="min-w-0">
        <span className="block text-[10px] muted">{labels[range.period]}</span>
        <span dir={range.period === "custom" || range.period === "week" ? "ltr" : undefined} className="block text-xs font-semibold">{reportRangeLabel(range, locale)}</span>
      </span> : <span className="min-w-0 py-1 text-xs font-semibold">{dict.allTransactions}</span>}
      <ChevronDown size={14} className="shrink-0" />
    </button>
    <button type="button" disabled={!range} className="flex h-10 w-10 shrink-0 items-center justify-center disabled:opacity-40"
      onClick={() => { if (range) onChange(shiftReportRange(range, 1)); }} aria-label={dict.nextPeriod}>
      {fa ? <ChevronLeft size={19} /> : <ChevronRight size={19} />}
    </button>
  </div>;
}
