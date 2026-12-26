"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChartNoAxesColumn, History } from "lucide-react";
import { BackButton } from "@/component/back-button";
import { HistoryDrawer } from "@/component/history-drawer";
import { InstallmentMonthCard } from "@/component/installments/installment-month-card";
import { InstallmentStatusDrawer } from "@/component/installments/installment-status-drawer";
import { PageHeader } from "@/component/page-header";
import { PaymentAccountDrawer } from "@/component/payment-account-drawer";
import { useApp } from "@/component/providers";
import { CardSkeleton, PageHeaderSkeleton } from "@/component/skeleton";
import { Snackbar } from "@/component/snackbar";
import { api } from "@/utils/client";
import { groupInstallments } from "@/utils/installment-groups";
import { summarizeInstallments } from "@/utils/installment-status";
import { persistLastAccountId } from "@/utils/last-account";
import { bankAccountsQuery, installmentsQuery, invalidateTransactionQueries } from "@/utils/queries";
import { useJalaliToday } from "@/utils/use-jalali-today";
import type { Snack } from "@/model/ui";

export function InstallmentsView() {
  const { dict, locale, hideBalances } = useApp();
  const today = useJalaliToday();
  const queryClient = useQueryClient();
  const [openKeys, setOpenKeys] = useState<string[]>([]);
  const [historyOpenKeys, setHistoryOpenKeys] = useState<string[]>([]);
  const [statusOpen, setStatusOpen] = useState(false);
  const [statusVisible, setStatusVisible] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [payVisible, setPayVisible] = useState(false);
  const [snack, setSnack] = useState<Snack | null>(null);
  const snackTimer = useRef<number | null>(null);
  const installmentsQueryResult = useQuery(installmentsQuery());
  const accountsQuery = useQuery(bankAccountsQuery());
  const transactions = installmentsQueryResult.data?.transactions;
  const plans = installmentsQueryResult.data?.plans ?? [];
  const accounts = accountsQuery.data?.accounts ?? [];
  const loading = !today || installmentsQueryResult.isPending || accountsQuery.isPending;
  const hasInstallments = plans.length > 0 || (transactions ?? []).length > 0;

  const upcoming = useMemo(() => {
    return (transactions ?? []).filter((tx) => !tx.installmentPaidAt);
  }, [transactions]);
  const past = useMemo(() => {
    return (transactions ?? []).filter((tx) => Boolean(tx.installmentPaidAt));
  }, [transactions]);
  const groups = useMemo(() => {
    if (!today) return [];
    return groupInstallments(upcoming, today);
  }, [upcoming, today]);
  const historyGroups = useMemo(() => {
    if (!today) return [];
    return groupInstallments(past, today).reverse();
  }, [past, today]);
  const status = useMemo(() => {
    return summarizeInstallments(plans, transactions ?? []);
  }, [plans, transactions]);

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

  const payInstallment = useMutation({
    mutationFn: ({ id, accountId }: { id: string; accountId: string | null }) =>
      api(`/api/installments/${encodeURIComponent(id)}/pay`, {
        method: "POST",
        body: JSON.stringify({ accountId }),
      }),
    onSuccess: async (_data, variables) => {
      persistLastAccountId(variables.accountId);
      await invalidateTransactionQueries(queryClient);
      closePay();
      showSnack(dict.loanPaymentRecorded);
    },
    onError: () => showSnack(dict.error, "err"),
  });

  function toggle(key: string) {
    setOpenKeys((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
  }

  function toggleHistory(key: string) {
    setHistoryOpenKeys((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    );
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

  function askPay(id: string) {
    if (payInstallment.isPending) return;
    setPayingId(id);
    requestAnimationFrame(() => setPayVisible(true));
  }

  function closePay() {
    setPayVisible(false);
    window.setTimeout(() => setPayingId(null), 280);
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
        <h1 className="text-2xl font-bold">{dict.installments}</h1>
        <BackButton href="/home" />
      </PageHeader>

      {!hasInstallments ? <p className="muted text-sm">{dict.emptyInstallments}</p> : null}

      {hasInstallments ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className="card flex h-12 items-center justify-center gap-2 rounded-[14px] px-3 text-[13px] leading-4 font-semibold"
              onClick={openStatus}
            >
              <ChartNoAxesColumn size={16} />
              {dict.installmentStatus}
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
            <p className="muted text-sm">{dict.emptyUpcomingInstallments}</p>
          ) : (
            groups.map((group) => (
              <InstallmentMonthCard
                key={group.key}
                group={group}
                locale={locale}
                dict={dict}
                today={today}
                payingId={payInstallment.isPending ? payInstallment.variables?.id ?? payingId : null}
                openKeys={openKeys}
                onToggle={toggle}
                onPay={askPay}
              />
            ))
          )}
        </div>
      ) : null}

      {statusOpen ? (
        <InstallmentStatusDrawer
          visible={statusVisible}
          locale={locale}
          dict={dict}
          summary={status}
          onClose={closeStatus}
        />
      ) : null}

      {historyOpen ? (
        <HistoryDrawer
          visible={historyVisible}
          title={dict.history}
          empty={historyGroups.length === 0}
          dict={dict}
          onClose={closeHistory}
        >
          {historyGroups.map((group) => (
            <InstallmentMonthCard
              key={group.key}
              group={group}
              compact
              locale={locale}
              dict={dict}
              openKeys={historyOpenKeys}
              onToggle={toggleHistory}
            />
          ))}
        </HistoryDrawer>
      ) : null}

      {payingId ? (
        <PaymentAccountDrawer
          visible={payVisible}
          accounts={accounts}
          locale={locale}
          dict={dict}
          hideBalances={hideBalances}
          pending={payInstallment.isPending}
          onClose={closePay}
          onPick={(accountId) => {
            if (!payingId || payInstallment.isPending) return;
            payInstallment.mutate({ id: payingId, accountId });
          }}
        />
      ) : null}

      {snack ? <Snackbar snack={snack} /> : null}
    </main>
  );
}
