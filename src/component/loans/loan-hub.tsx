"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, ChevronLeft, HandCoins, ShieldCheck } from "lucide-react";
import { BackButton } from "@/component/back-button";
import { LoanAddDrawer } from "@/component/loans/loan-add-drawer";
import { PageHeader } from "@/component/page-header";
import { PlusIcon } from "@/component/plus-icon";
import { useApp } from "@/component/providers";
import { Skeleton } from "@/component/skeleton";
import { api } from "@/utils/client";
import { formatGrouped, parseAmount, parseDecimal } from "@/utils/format";
import { addJalaliMonths } from "@/utils/jalali";
import { loansQuery, queryKeys } from "@/utils/queries";
import { useJalaliToday } from "@/utils/use-jalali-today";
import { useLoanCatalog } from "@/utils/use-loan-catalog";

export function LoanHub() {
  const { dict, locale } = useApp();
  const router = useRouter();
  const queryClient = useQueryClient();
  const today = useJalaliToday();
  const catalog = useLoanCatalog();
  const query = useQuery(loansQuery());
  const data = query.data;
  const activeCount = data ? new Set(data.transactions
    .filter(row => !row.loanPaidAt && row.loanPlanId)
    .map(row => row.loanPlanId)).size : null;
  // Retain access to payment history after the last active loan is repaid.
  const hasLoans = Boolean(data && (data.plans.length || data.transactions.length));
  const fa = locale === "fa";
  const cardClass = "card flex min-h-16 w-full items-center gap-3 p-3 text-start text-ink";
  const arrowClass = locale === "en" ? "rotate-180 text-muted shrink-0" : "text-muted shrink-0";

  const [adding, setAdding] = useState(false);
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const [bank, setBank] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState("");
  const [months, setMonths] = useState("");
  const [year, setYear] = useState<number | null>(null);
  const [month, setMonth] = useState<number | null>(null);
  const [day, setDay] = useState<number | null>(null);
  const [error, setError] = useState("");

  function resetForm() {
    setStep(0);
    setBank(null);
    setAmount("");
    setRate("");
    setMonths("");
    setError("");
    if (today) {
      const next = addJalaliMonths(today.year, today.month, today.day, 1);
      setYear(next.year);
      setMonth(next.month);
      setDay(next.day);
    }
  }

  function openDrawer() {
    resetForm();
    setAdding(true);
    requestAnimationFrame(() => setVisible(true));
  }

  function closeDrawer() {
    setVisible(false);
    window.setTimeout(() => {
      setAdding(false);
      resetForm();
    }, 280);
  }

  function loanFormReady() {
    return Boolean(bank && parseAmount(amount) > 0 && parseAmount(months) > 0 && year && month && day);
  }

  const saveLoan = useMutation({
    mutationFn: () =>
      api("/api/loans", {
        method: "POST",
        body: JSON.stringify({
          bank,
          amount: parseAmount(amount),
          rate: parseDecimal(rate),
          months: parseAmount(months),
          year,
          month,
          day,
        }),
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.loans }),
        queryClient.invalidateQueries({ queryKey: ["transactions"] }),
        queryClient.invalidateQueries({ queryKey: ["stats"] }),
      ]);
      setVisible(false);
      setAdding(false);
      resetForm();
      router.push("/loans/active");
    },
    onError: () => setError(dict.error),
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!loanFormReady()) {
      setError(dict.required);
      return;
    }
    setError("");
    saveLoan.mutate();
  }

  function onShowSchedule() {
    if (!loanFormReady()) {
      setError(dict.required);
      return;
    }
    setError("");
    setStep(2);
  }

  return (
    <main className="px-4 pb-6">
      <PageHeader className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">{dict.loans}</h1>
        <div className="flex items-center gap-2">
          <button type="button" onClick={openDrawer} className="accent-btn flex h-11 items-center gap-2 rounded-[14px] px-3 text-sm font-semibold">
            <PlusIcon size={16} />{dict.addLoan}
          </button>
          <BackButton href="/home" />
        </div>
      </PageHeader>

      <nav aria-label={dict.loans} className="grid gap-3">
        {query.isPending ? (
          <Skeleton className="h-16 w-full rounded-3xl" />
        ) : hasLoans || query.isError ? (
          <Link href="/loans/active" className={cardClass}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-ink">
              <HandCoins size={22} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1 text-sm font-bold text-ink">{dict.activeLoans || (fa ? "وام‌های فعال" : "Active loans")}</span>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-bg px-2.5 py-1 text-xs font-semibold tabular-nums text-ink">
              {activeCount === null ? (fa ? "نامشخص" : "Unknown") : fa
                ? `${formatGrouped(activeCount, locale)} وام فعال`
                : `${formatGrouped(activeCount, locale)} active loan${activeCount === 1 ? "" : "s"}`}
            </span>
            <ChevronLeft size={17} className={arrowClass} aria-hidden="true" />
          </Link>
        ) : null}
        <Link href="/loans/guide" className={cardClass}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bg text-ink">
            <BookOpen size={22} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1 text-sm font-bold text-ink">{fa ? "راهنمای وام بانکی" : "Bank loan guide"}</span>
          <ChevronLeft size={17} className={arrowClass} aria-hidden="true" />
        </Link>
        <Link href="/loans/collateral" className={cardClass}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bg text-ink">
            <ShieldCheck size={22} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1 text-sm font-bold text-ink">{fa ? "راهنمای وام وثیقه‌ای" : "Collateral loan guide"}</span>
          <ChevronLeft size={17} className={arrowClass} aria-hidden="true" />
        </Link>
      </nav>

      {adding ? (
        <LoanAddDrawer
          visible={visible}
          adding={adding}
          step={step}
          banks={catalog.banks}
          bank={bank}
          bankName={bank ? catalog.bankLabel(bank, locale) : ""}
          amount={amount}
          rate={rate}
          months={months}
          year={year}
          month={month}
          day={day}
          today={today}
          error={error}
          saving={saveLoan.isPending}
          locale={locale}
          dict={dict}
          rtl={fa}
          onClose={closeDrawer}
          onBack={() => (step === 0 ? closeDrawer() : setStep(step - 1))}
          onPickBank={(next) => {
            setBank(next);
            setStep(1);
          }}
          onAmount={setAmount}
          onRate={setRate}
          onMonths={setMonths}
          onDate={(next) => {
            setYear(next.year);
            setMonth(next.month);
            setDay(next.day);
          }}
          onShowSchedule={onShowSchedule}
          onSubmit={onSubmit}
        />
      ) : null}
    </main>
  );
}
