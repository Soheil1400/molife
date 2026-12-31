"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChartNoAxesColumn, History } from "lucide-react";
import { BackButton } from "@/component/back-button";
import { HistoryDrawer } from "@/component/history-drawer";
import { LoanAddDrawer } from "@/component/loans/loan-add-drawer";
import { LoanDeleteDrawer } from "@/component/loans/loan-delete-drawer";
import { LoanMonthCard } from "@/component/loans/loan-month-card";
import { LoanStatusDrawer } from "@/component/loans/loan-status-drawer";
import { PageHeader } from "@/component/page-header";
import { PaymentAccountDrawer } from "@/component/payment-account-drawer";
import { PlusIcon } from "@/component/plus-icon";
import { useApp } from "@/component/providers";
import { CardSkeleton, PageHeaderSkeleton } from "@/component/skeleton";
import { Snackbar } from "@/component/snackbar";
import { api } from "@/utils/client";
import { parseAmount, parseDecimal } from "@/utils/format";
import { groupLoans } from "@/utils/loan-groups";
import { splitLoanPayments, summarizeLoans } from "@/utils/loan-status";
import { persistLastAccountId } from "@/utils/last-account";
import { bankAccountsQuery, invalidateTransactionQueries, loansQuery, queryKeys } from "@/utils/queries";
import { useJalaliToday } from "@/utils/use-jalali-today";
import { useLoanCatalog } from "@/utils/use-loan-catalog";
import type { Snack } from "@/model/ui";

export function LoansView() {
  const { dict, locale, hideBalances } = useApp();
  const today = useJalaliToday();
  const queryClient = useQueryClient();
  const loansQueryResult = useQuery(loansQuery());
  const accountsQuery = useQuery(bankAccountsQuery());
  const catalog = useLoanCatalog();
  const transactions = loansQueryResult.data?.transactions;
  const plans = loansQueryResult.data?.plans ?? [];
  const accounts = accountsQuery.data?.accounts ?? [];
  const loading = !today || loansQueryResult.isPending || catalog.isPending || accountsQuery.isPending;
  const [adding, setAdding] = useState(false);
  const [visible, setVisible] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [statusVisible, setStatusVisible] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deleteVisible, setDeleteVisible] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [payVisible, setPayVisible] = useState(false);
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
  const prefillHandled = useRef(false);
  const rtl = locale === "fa";

  const bankIds = catalog.banks.map((item) => item.id);
  const { unpaid: upcomingLoans, paid: pastLoans } = useMemo(
    () => splitLoanPayments(transactions ?? []),
    [transactions],
  );
  const groups = useMemo(() => {
    if (!today) return [];
    return groupLoans(upcomingLoans, today, bankIds);
  }, [upcomingLoans, today, bankIds]);
  const historyGroups = useMemo(() => {
    if (!today) return [];
    return groupLoans(pastLoans, today, bankIds).reverse();
  }, [pastLoans, today, bankIds]);
  const hasLoans = plans.length > 0 || (transactions ?? []).length > 0;

  const status = useMemo(() => {
    if (!today) {
      return { borrowed: 0, paid: 0, remaining: 0, items: [] };
    }
    return summarizeLoans(plans, transactions ?? []);
  }, [plans, transactions, today]);

  useEffect(() => {
    return () => {
      if (snackTimer.current) window.clearTimeout(snackTimer.current);
    };
  }, []);

  useEffect(() => {
    if (loading || !today || prefillHandled.current) return;
    const params = new URLSearchParams(window.location.search);
    const paramBank = params.get("bank");
    const paramRate = params.get("rate");
    const addRequested = params.get("add") === "1";
    if (!addRequested && (!paramBank || !catalog.isBankId(paramBank))) return;

    prefillHandled.current = true;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      setBank(paramBank && catalog.isBankId(paramBank) ? paramBank : null);
      setAmount("");
      setRate(paramRate ?? "");
      setMonths("");
      setError("");
      setYear(today.year);
      setMonth(today.month);
      setDay(today.day);
      setStep(paramBank && catalog.isBankId(paramBank) ? 1 : 0);
      setAdding(true);
      inner = requestAnimationFrame(() => setVisible(true));
      window.history.replaceState(null, "", window.location.pathname);
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [loading, today, catalog]);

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
    setYear(today.year);
    setMonth(today.month);
    setDay(today.day);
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

  function openStatus() {
    setStatusOpen(true);
    requestAnimationFrame(() => setStatusVisible(true));
  }

  function closeStatus() {
    setStatusVisible(false);
    window.setTimeout(() => setStatusOpen(false), 280);
  }

  function openHistory() {
    setHistoryOpen(true);
    requestAnimationFrame(() => setHistoryVisible(true));
  }

  function closeHistory() {
    setHistoryVisible(false);
    window.setTimeout(() => setHistoryOpen(false), 280);
  }

  function askDelete(id: string) {
    setPendingDeleteId(id);
    requestAnimationFrame(() => setDeleteVisible(true));
  }

  function closeDelete() {
    setDeleteVisible(false);
    window.setTimeout(() => setPendingDeleteId(null), 280);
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
      closeDelete();
      showSnack(dict.loanDeleted);
    },
    onError: () => showSnack(dict.error, "err"),
  });

  const payInstallment = useMutation({
    mutationFn: ({
      id,
      accountId,
      date,
    }: {
      id: string;
      accountId: string | null;
      date: { year: number; month: number; day: number };
    }) =>
      api(`/api/loans/installments/${encodeURIComponent(id)}/pay`, {
        method: "POST",
        body: JSON.stringify({ accountId, year: date.year, month: date.month, day: date.day }),
      }),
    onSuccess: async (_data, variables) => {
      persistLastAccountId(variables.accountId);
      await invalidateTransactionQueries(queryClient);
      closePay();
      showSnack(dict.loanPaymentRecorded);
    },
    onError: () => showSnack(dict.error, "err"),
  });

  function askPay(id: string) {
    if (payInstallment.isPending) return;
    setPayingId(id);
    requestAnimationFrame(() => setPayVisible(true));
  }

  function closePay() {
    setPayVisible(false);
    window.setTimeout(() => setPayingId(null), 280);
  }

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
        <h1 className="text-xl font-bold sm:text-2xl">{dict.activeLoans}</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="accent-btn flex h-11 items-center gap-2 rounded-[14px] px-3 text-sm font-semibold"
            onClick={() => openDrawer()}
          >
            <PlusIcon size={16} />
            {dict.addLoan}
          </button>
          <BackButton href="/loans" />
        </div>
      </PageHeader>

      {!hasLoans ? (
        <p className="muted text-sm">{dict.emptyUpcomingLoans}</p>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className="card flex h-12 items-center justify-center gap-2 rounded-[14px] px-3 text-[13px] leading-4 font-semibold"
              onClick={openStatus}
            >
              <ChartNoAxesColumn size={16} />
              {dict.loanStatus}
            </button>
            <button
              type="button"
              className="card flex h-12 items-center justify-center gap-2 rounded-[14px] px-3 text-[13px] leading-4 font-semibold"
              onClick={openHistory}
            >
              <History size={16} />
              {dict.history}
            </button>
          </div>
          {groups.length === 0 ? (
            <p className="muted text-sm">{dict.emptyUpcomingLoans}</p>
          ) : (
            groups.map((group) => (
              <LoanMonthCard
                key={group.key}
                group={group}
                locale={locale}
                dict={dict}
                today={today}
                payingId={payInstallment.isPending ? payInstallment.variables?.id ?? payingId : null}
                onPay={askPay}
              />
            ))
          )}
        </div>
      )}

      {historyOpen ? (
        <HistoryDrawer
          visible={historyVisible}
          title={dict.history}
          empty={historyGroups.length === 0}
          dict={dict}
          onClose={closeHistory}
        >
          {historyGroups.map((group) => (
            <LoanMonthCard
              key={group.key}
              group={group}
              compact
              locale={locale}
              dict={dict}
            />
          ))}
        </HistoryDrawer>
      ) : null}

      {statusOpen ? (
        <LoanStatusDrawer
          visible={statusVisible}
          locale={locale}
          dict={dict}
          summary={status}
          bankLabel={(id) => catalog.bankLabel(id, locale)}
          onClose={closeStatus}
          onDelete={askDelete}
        />
      ) : null}

      {pendingDeleteId ? (
        <LoanDeleteDrawer
          visible={deleteVisible}
          dict={dict}
          onClose={closeDelete}
          onConfirm={() => deleteLoan.mutate(pendingDeleteId)}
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

      {payingId && today ? (() => {
        const payingTx = (transactions ?? []).find((tx) => tx.id === payingId) ?? null;
        const defaultDate = payingTx
          ? { year: payingTx.jalaliYear, month: payingTx.jalaliMonth, day: payingTx.jalaliDay }
          : today;
        return (
          <PaymentAccountDrawer
            key={payingId}
            visible={payVisible}
            accounts={accounts}
            locale={locale}
            dict={dict}
            hideBalances={hideBalances}
            pending={payInstallment.isPending}
            today={today}
            defaultDate={defaultDate}
            onClose={closePay}
            onPick={(accountId, date) => {
              if (!payingId || payInstallment.isPending) return;
              payInstallment.mutate({ id: payingId, accountId, date });
            }}
          />
        );
      })() : null}

      {snack ? <Snackbar snack={snack} /> : null}
    </main>
  );
}
