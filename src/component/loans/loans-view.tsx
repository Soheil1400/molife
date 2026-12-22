"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen } from "lucide-react";
import { BackButton } from "@/component/back-button";
import { LoanAddDrawer } from "@/component/loans/loan-add-drawer";
import { LoanGuide } from "@/component/loans/loan-guide";
import { LoanGuideDrawer } from "@/component/loans/loan-guide-drawer";
import { LoanMonthCard } from "@/component/loans/loan-month-card";
import { PageHeader } from "@/component/page-header";
import { PlusIcon } from "@/component/plus-icon";
import { useApp } from "@/component/providers";
import { CardSkeleton, PageHeaderSkeleton } from "@/component/skeleton";
import { Snackbar } from "@/component/snackbar";
import { api } from "@/utils/client";
import { parseAmount, parseDecimal } from "@/utils/format";
import { addJalaliMonths } from "@/utils/jalali";
import { groupLoans } from "@/utils/loan-groups";
import { loansQuery, queryKeys } from "@/utils/queries";
import { useJalaliToday } from "@/utils/use-jalali-today";
import { useLoanCatalog } from "@/utils/use-loan-catalog";
import type { LoanOfferRecord } from "@/model/loan";
import type { Snack } from "@/model/ui";

export function LoansView() {
  const { dict, locale } = useApp();
  const today = useJalaliToday();
  const queryClient = useQueryClient();
  const loansQueryResult = useQuery(loansQuery());
  const catalog = useLoanCatalog();
  const transactions = loansQueryResult.data?.transactions;
  const loading = !today || loansQueryResult.isPending || catalog.isPending;
  const [openKeys, setOpenKeys] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [visible, setVisible] = useState(false);
  const [guiding, setGuiding] = useState(false);
  const [guideVisible, setGuideVisible] = useState(false);
  const [step, setStep] = useState(0);
  const [bank, setBank] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState("");
  const [months, setMonths] = useState("");
  const [year, setYear] = useState<number | null>(null);
  const [month, setMonth] = useState<number | null>(null);
  const [day, setDay] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [snack, setSnack] = useState<Snack | null>(null);
  const snackTimer = useRef<number | null>(null);
  const rtl = locale === "fa";

  const groups = useMemo(() => {
    if (!today) return [];
    return groupLoans(
      transactions ?? [],
      today,
      catalog.banks.map((item) => item.id),
    );
  }, [transactions, today, catalog.banks]);

  useEffect(() => {
    return () => {
      if (snackTimer.current) window.clearTimeout(snackTimer.current);
    };
  }, []);

  function showSnack(text: string, tone: Snack["tone"] = "ok") {
    if (snackTimer.current) window.clearTimeout(snackTimer.current);
    setSnack({ text, tone });
    snackTimer.current = window.setTimeout(() => {
      setSnack(null);
      snackTimer.current = null;
    }, 3200);
  }

  function defaultStart() {
    if (!today) return;
    const next = addJalaliMonths(today.year, today.month, today.day, 1);
    setYear(next.year);
    setMonth(next.month);
    setDay(next.day);
  }

  function resetForm() {
    setStep(0);
    setBank(null);
    setAmount("");
    setRate("");
    setMonths("");
    setError("");
    defaultStart();
  }

  function openDrawer(offer?: LoanOfferRecord) {
    resetForm();
    if (offer) {
      setBank(offer.bank);
      setRate(String(offer.rate));
      setStep(1);
    }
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

  function openGuide() {
    setGuiding(true);
    requestAnimationFrame(() => setGuideVisible(true));
  }

  function closeGuide() {
    setGuideVisible(false);
    window.setTimeout(() => setGuiding(false), 280);
  }

  function pickGuideOffer(offer: LoanOfferRecord) {
    closeGuide();
    window.setTimeout(() => openDrawer(offer), 280);
  }

  function toggle(key: string) {
    setOpenKeys((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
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
      closeDrawer();
      showSnack(dict.loanAdded);
    },
    onError: () => setError(dict.error),
  });

  const deleteLoan = useMutation({
    mutationFn: (id: string) => api(`/api/loans/${id}`, { method: "DELETE" }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.loans }),
        queryClient.invalidateQueries({ queryKey: ["transactions"] }),
        queryClient.invalidateQueries({ queryKey: ["stats"] }),
      ]);
      showSnack(dict.loanDeleted);
    },
    onError: () => showSnack(dict.error, "err"),
  });

  function loanFormReady() {
    return Boolean(
      bank && parseAmount(amount) > 0 && parseAmount(months) > 0 && year && month && day,
    );
  }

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

  if (loading) {
    return (
      <main className="px-4 pb-6">
        <PageHeaderSkeleton />
        <CardSkeleton rows={4} />
      </main>
    );
  }

  return (
    <main className="px-4 pb-6">
      <PageHeader className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{dict.loans}</h1>
        <div className="flex items-center gap-2">
          {groups.length > 0 ? (
            <button
              type="button"
              className="card flex h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold"
              onClick={openGuide}
            >
              <BookOpen size={16} />
              {dict.loanGuide}
            </button>
          ) : null}
          <button
            type="button"
            className="accent-btn flex h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold"
            onClick={() => openDrawer()}
          >
            <PlusIcon size={16} />
            {dict.addLoan}
          </button>
          <BackButton href="/home" />
        </div>
      </PageHeader>

      {groups.length === 0 ? (
        <LoanGuide
          locale={locale}
          dict={dict}
          offers={catalog.offers}
          bankLabel={(id) => catalog.bankLabel(id, locale)}
          onPick={openDrawer}
        />
      ) : (
        <div className="space-y-4">
          {groups.map((group) => (
            <LoanMonthCard
              key={group.key}
              group={group}
              locale={locale}
              dict={dict}
              openKeys={openKeys}
              onToggle={toggle}
              onDelete={(id) => {
                if (window.confirm(dict.confirmDelete)) deleteLoan.mutate(id);
              }}
            />
          ))}
        </div>
      )}

      {guiding ? (
        <LoanGuideDrawer
          visible={guideVisible}
          locale={locale}
          dict={dict}
          offers={catalog.offers}
          bankLabel={(id) => catalog.bankLabel(id, locale)}
          onClose={closeGuide}
          onPick={pickGuideOffer}
        />
      ) : null}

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
          rtl={rtl}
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

      {snack ? <Snackbar snack={snack} /> : null}
    </main>
  );
}
