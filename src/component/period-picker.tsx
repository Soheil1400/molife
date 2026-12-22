"use client";

import { useEffect, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useApp } from "@/component/providers";
import { formatPlainNumber } from "@/utils/format";
import { monthLabel } from "@/utils/jalali";

export function PeriodPicker({
  year,
  month,
  years,
  todayYear,
  todayMonth,
  onChange,
}: {
  year: number;
  month: number;
  years: number[];
  todayYear: number;
  todayMonth: number;
  onChange: (year: number, month: number) => void;
}) {
  const { dict, locale } = useApp();
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState<"year" | "month">("year");
  const [draftYear, setDraftYear] = useState(year);
  const rtl = locale === "fa";
  const PrevIcon = rtl ? ChevronRight : ChevronLeft;
  const NextIcon = rtl ? ChevronLeft : ChevronRight;

  const title =
    month > 0
      ? `${monthLabel(month, locale)} ${formatPlainNumber(year, locale)}`
      : `${dict.allMonths} ${formatPlainNumber(year, locale)}`;

  const subtitle =
    month === todayMonth && year === todayYear
      ? dict.thisMonth
      : month === 0 && year === todayYear
        ? dict.thisYear
        : month > 0
          ? dict.selectedMonth
          : dict.allMonths;

  function openDrawer() {
    setDraftYear(year);
    setStep("year");
    setOpen(true);
    requestAnimationFrame(() => setVisible(true));
  }

  function closeDrawer() {
    setVisible(false);
    window.setTimeout(() => setOpen(false), 280);
  }

  function shift(delta: number) {
    if (month === 0) {
      onChange(year + delta, 0);
      return;
    }
    const next = month + delta;
    if (next < 1) onChange(year - 1, 12);
    else if (next > 12) onChange(year + 1, 1);
    else onChange(year, next);
  }

  function apply(nextYear: number, nextMonth: number) {
    onChange(nextYear, nextMonth);
    closeDrawer();
  }

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") closeDrawer();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <div className="mb-4 flex items-center gap-2">
        <button
          type="button"
          className="card flex h-11 w-11 items-center justify-center"
          onClick={() => shift(-1)}
          aria-label={dict.prevPeriod}
        >
          <PrevIcon size={20} />
        </button>
        <button
          type="button"
          className="flex min-w-0 flex-1 flex-col items-center justify-center py-1"
          onClick={openDrawer}
        >
          <span className="text-lg font-bold">{title}</span>
          <span className="text-sm font-semibold text-income">{subtitle}</span>
        </button>
        <button
          type="button"
          className="card flex h-11 w-11 items-center justify-center"
          onClick={() => shift(1)}
          aria-label={dict.nextPeriod}
        >
          <NextIcon size={20} />
        </button>
        <button
          type="button"
          className="card flex h-11 w-11 items-center justify-center"
          onClick={openDrawer}
          aria-label={dict.pickDate}
        >
          <CalendarDays size={18} />
        </button>
      </div>

      {open ? (
        <div className="fixed inset-0 z-40 flex items-end justify-center">
          <button
            type="button"
            className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${
              visible ? "opacity-100" : "opacity-0"
            }`}
            aria-label={dict.cancel}
            onClick={closeDrawer}
          />
          <div
            className={`relative w-full max-w-[430px] rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
              visible ? "translate-y-0" : "translate-y-full"
            }`}
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-lg font-bold">{dict.pickDate}</p>
                <p className="muted text-sm">
                  {step === "year" ? dict.pickYearFirst : dict.pickMonthThen}
                </p>
              </div>
              {step === "month" ? (
                <button
                  type="button"
                  className="rounded-lg px-3 py-2 text-sm font-semibold"
                  onClick={() => setStep("year")}
                >
                  {dict.year} {formatPlainNumber(draftYear, locale)}
                </button>
              ) : null}
            </div>

            {step === "year" ? (
              <div className="grid grid-cols-3 gap-2">
                {years.map((item) => {
                  const selected = item === draftYear;
                  return (
                    <button
                      key={item}
                      type="button"
                      className={`rounded-xl px-3 py-4 text-base font-semibold ${
                        selected ? "accent-btn" : "bg-bg"
                      }`}
                      onClick={() => {
                        setDraftYear(item);
                        setStep("month");
                      }}
                    >
                      {formatPlainNumber(item, locale)}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  type="button"
                  className={`w-full rounded-xl px-4 py-3 text-sm font-semibold ${
                    year === draftYear && month === 0 ? "accent-btn" : "bg-bg"
                  }`}
                  onClick={() => apply(draftYear, 0)}
                >
                  {dict.allMonths}
                </button>
                <div className="grid grid-cols-3 gap-2">
                  {Array.from({ length: 12 }, (_, index) => index + 1).map((item) => {
                    const selected = year === draftYear && month === item;
                    const current = todayYear === draftYear && todayMonth === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        className={`rounded-xl px-2 py-3 text-sm font-semibold ${
                          selected ? "accent-btn" : current ? "bg-bg ring-2 ring-accent" : "bg-bg"
                        }`}
                        onClick={() => apply(draftYear, item)}
                      >
                        {monthLabel(item, locale)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
