"use client";

import { FormEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CalendarRange, Save } from "lucide-react";
import { BankIcon } from "@/component/bank-icon";
import { BackButton } from "@/component/back-button";
import { Field } from "@/component/field";
import { JalaliCalendar, JalaliDateField } from "@/component/jalali-date-field";
import type { BankRecord } from "@/model/loan";
import {
  formatGrouped,
  formatInputAmount,
  formatInputDecimal,
  formatPlainNumber,
  formatToman,
  parseAmount,
  parseDecimal,
} from "@/utils/format";
import { monthLabel } from "@/utils/jalali";
import { buildLoanSchedule } from "@/utils/loans";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";

export function LoanAddDrawer({
  visible,
  adding,
  step,
  banks,
  bank,
  bankName,
  amount,
  rate,
  months,
  year,
  month,
  day,
  today,
  error,
  saving,
  locale,
  dict,
  rtl,
  onClose,
  onBack,
  onPickBank,
  onAmount,
  onRate,
  onMonths,
  onDate,
  onShowSchedule,
  onSubmit,
}: {
  visible: boolean;
  adding: boolean;
  step: number;
  banks: BankRecord[];
  bank: string | null;
  bankName: string;
  amount: string;
  rate: string;
  months: string;
  year: number | null;
  month: number | null;
  day: number | null;
  today: { year: number; month: number; day: number } | null;
  error: string;
  saving: boolean;
  locale: Locale;
  dict: Dictionary;
  rtl: boolean;
  onClose: () => void;
  onBack: () => void;
  onPickBank: (bank: string) => void;
  onAmount: (value: string) => void;
  onRate: (value: string) => void;
  onMonths: (value: string) => void;
  onDate: (next: { year: number; month: number; day: number }) => void;
  onShowSchedule: () => void;
  onSubmit: (event: FormEvent) => void;
}) {
  const stepRefs = useRef<Array<HTMLDivElement | HTMLFormElement | null>>([null, null, null, null]);
  const paneRefs = useRef<Array<HTMLDivElement | null>>([null, null, null, null]);
  const [height, setHeight] = useState<number>();
  const [dateSlide, setDateSlide] = useState(false);
  const parsedAmount = parseAmount(amount);
  const parsedRate = parseDecimal(rate);
  const parsedMonths = parseAmount(months);
  const schedule = useMemo(() => {
    if (!year || !month || !day || parsedAmount <= 0 || parsedMonths <= 0) return [];
    return buildLoanSchedule(parsedAmount, parsedRate, parsedMonths, { year, month, day });
  }, [parsedAmount, parsedRate, parsedMonths, year, month, day]);
  const totalRepayment = schedule.reduce((sum, item) => sum + item.amount, 0);
  const interestAmount = Math.max(totalRepayment - parsedAmount, 0);

  const [prevStep, setPrevStep] = useState(step);
  if (prevStep !== step) {
    setPrevStep(step);
    setDateSlide(false);
  }

  const activeSlide = step === 0 ? 0 : step === 1 ? (dateSlide ? 2 : 1) : 3;

  useLayoutEffect(() => {
    if (!adding) return;
    const node = stepRefs.current[activeSlide];
    if (!node) return;
    const update = () => setHeight(node.scrollHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [
    adding,
    activeSlide,
    bank,
    amount,
    rate,
    months,
    year,
    month,
    day,
    error,
    locale,
    schedule.length,
  ]);

  useEffect(() => {
    paneRefs.current.forEach((pane) => {
      if (pane) pane.scrollTop = 0;
    });
  }, [activeSlide]);

  function handleBack() {
    if (dateSlide) {
      setDateSlide(false);
      return;
    }
    onBack();
  }

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button
        type="button"
        className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        aria-label={dict.cancel}
        onClick={onClose}
      />
      <div
        className={`relative max-h-[88dvh] w-full max-w-[430px] overflow-hidden rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <div className="mb-4 flex items-center gap-3">
          {step > 0 || dateSlide ? <BackButton onClick={handleBack} /> : null}
          <div>
            <p className="text-lg font-bold">{dict.addLoan}</p>
            <p className="muted text-sm">
              {dateSlide
                ? dict.pickTxDate
                : step === 0
                  ? dict.pickBank
                  : step === 2
                    ? dict.installments
                    : bank
                      ? bankName
                      : dict.loanDetails}
            </p>
          </div>
        </div>
        <div
          className="overflow-hidden transition-[height] duration-300 ease-out"
          style={{ height, maxHeight: "70dvh" }}
        >
          <div
            className="flex h-full transition-transform duration-300 ease-out"
            style={{
              alignItems: "flex-start",
              transform: `translateX(${rtl ? activeSlide * 100 : -activeSlide * 100}%)`,
            }}
          >
            <div
              ref={(node) => {
                paneRefs.current[0] = node;
              }}
              className="h-full w-full shrink-0 overflow-y-auto"
            >
              <div
                ref={(node) => {
                  stepRefs.current[0] = node;
                }}
                className="grid grid-cols-2 gap-3"
              >
                {banks.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-bg px-3 py-4"
                    onClick={() => onPickBank(item.id)}
                  >
                    <BankIcon bank={item.id} size={48} />
                    <span className="text-center text-sm font-semibold">
                      {locale === "fa" ? item.fa : item.en}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div
              ref={(node) => {
                paneRefs.current[1] = node;
              }}
              className="h-full w-full shrink-0 overflow-y-auto"
            >
              <form
                ref={(node) => {
                  stepRefs.current[1] = node;
                }}
                className="space-y-3"
                onSubmit={onSubmit}
              >
                <div className="grid grid-cols-2 gap-3">
                  <Field
                    label={dict.loanAmount}
                    value={amount}
                    inputMode="numeric"
                    onChange={(value) => onAmount(formatInputAmount(value, locale))}
                  />
                  <Field
                    label={dict.loanRate}
                    value={rate}
                    inputMode="decimal"
                    onChange={(value) => onRate(formatInputDecimal(value, locale))}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field
                    label={dict.loanMonths}
                    value={months}
                    inputMode="numeric"
                    onChange={(value) => onMonths(formatInputAmount(value, locale))}
                  />
                  {today && year && month && day ? (
                    <JalaliDateField
                      year={year}
                      month={month}
                      day={day}
                      today={today}
                      compact
                      allowFuture
                      onOpen={() => setDateSlide(true)}
                      onChange={onDate}
                    />
                  ) : null}
                </div>
                {error ? <p className="text-sm text-danger">{error}</p> : null}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    className="accent-btn flex items-center justify-center gap-2 rounded-lg py-3 font-semibold"
                    disabled={saving}
                  >
                    <Save size={18} aria-hidden />
                    {saving ? dict.loading : dict.save}
                  </button>
                  <button
                    type="button"
                    className="flex items-center justify-center gap-2 rounded-lg bg-warning py-3 font-semibold text-accent-ink"
                    onClick={onShowSchedule}
                  >
                    <CalendarRange size={18} aria-hidden />
                    {dict.installments}
                  </button>
                </div>
              </form>
            </div>
            <div
              ref={(node) => {
                paneRefs.current[2] = node;
              }}
              className="h-full w-full shrink-0 overflow-y-auto"
            >
              <div
                ref={(node) => {
                  stepRefs.current[2] = node;
                }}
              >
                {today && year && month && day ? (
                  <JalaliCalendar
                    year={year}
                    month={month}
                    day={day}
                    today={today}
                    allowFuture
                    onChange={(next) => {
                      onDate(next);
                      setDateSlide(false);
                    }}
                  />
                ) : null}
              </div>
            </div>
            <div
              ref={(node) => {
                paneRefs.current[3] = node;
              }}
              className="h-full w-full shrink-0 overflow-y-auto"
            >
              <div
                ref={(node) => {
                  stepRefs.current[3] = node;
                }}
                className="space-y-3"
              >
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-2xl bg-bg p-3">
                    <p className="muted text-xs">{dict.loanAmount}</p>
                    <p className="mt-1 text-xs font-semibold">{formatGrouped(Math.round(parsedAmount), locale, 0)}</p>
                  </div>
                  <div className="rounded-2xl bg-bg p-3">
                    <p className="muted text-xs">{dict.loanTotalRepayment}</p>
                    <p className="mt-1 text-xs font-semibold">{formatGrouped(Math.round(totalRepayment), locale, 0)}</p>
                  </div>
                  <div className="rounded-2xl bg-bg p-3">
                    <p className="muted text-xs">{dict.loanInterestAmount}</p>
                    <p className="mt-1 text-xs font-semibold">{formatGrouped(Math.round(interestAmount), locale, 0)}</p>
                  </div>
                </div>
                <div className="overflow-hidden rounded-2xl border border-line">
                  <div className="grid grid-cols-[1fr_auto] bg-bg px-3 py-2 text-xs muted">
                    <span>{dict.installments}</span>
                    <span>{dict.amount}</span>
                  </div>
                  <div className="divide-y divide-line">
                    {schedule.map((item) => (
                      <div
                        key={`${item.year}-${item.month}-${item.day}-${item.index}`}
                        className="grid grid-cols-[1fr_auto] items-center gap-3 px-3 py-2 text-sm"
                      >
                        <span>
                          {dict.installmentOf} {formatPlainNumber(item.index, locale)} ·{" "}
                          {formatPlainNumber(item.day, locale)} {monthLabel(item.month, locale)}{" "}
                          {formatPlainNumber(item.year, locale)}
                        </span>
                        <span className="font-semibold">{formatToman(item.amount, locale)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
