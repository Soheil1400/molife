"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChartNoAxesColumn, History } from "lucide-react";
import { BackButton } from "@/component/back-button";
import { HistoryDrawer } from "@/component/history-drawer";
import { InstallmentMonthCard } from "@/component/installments/installment-month-card";
import { InstallmentStatusDrawer } from "@/component/installments/installment-status-drawer";
import { PageHeader } from "@/component/page-header";
import { useApp } from "@/component/providers";
import { CardSkeleton, PageHeaderSkeleton } from "@/component/skeleton";
import { isPastDue } from "@/utils/due-date";
import { groupInstallments } from "@/utils/installment-groups";
import { summarizeInstallments } from "@/utils/installment-status";
import { installmentsQuery } from "@/utils/queries";
import { useJalaliToday } from "@/utils/use-jalali-today";

export function InstallmentsView() {
  const { dict, locale } = useApp();
  const today = useJalaliToday();
  const [openKeys, setOpenKeys] = useState<string[]>([]);
  const [historyOpenKeys, setHistoryOpenKeys] = useState<string[]>([]);
  const [statusOpen, setStatusOpen] = useState(false);
  const [statusVisible, setStatusVisible] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const installmentsQueryResult = useQuery(installmentsQuery());
  const transactions = installmentsQueryResult.data?.transactions;
  const plans = installmentsQueryResult.data?.plans ?? [];
  const loading = !today || installmentsQueryResult.isPending;
  const hasInstallments = plans.length > 0 || (transactions ?? []).length > 0;

  const upcoming = useMemo(() => {
    if (!today) return [];
    return (transactions ?? []).filter((tx) => !isPastDue(tx, today));
  }, [transactions, today]);
  const past = useMemo(() => {
    if (!today) return [];
    return (transactions ?? []).filter((tx) => isPastDue(tx, today));
  }, [transactions, today]);
  const groups = useMemo(() => {
    if (!today) return [];
    return groupInstallments(upcoming, today);
  }, [upcoming, today]);
  const historyGroups = useMemo(() => {
    if (!today) return [];
    return groupInstallments(past, today);
  }, [past, today]);
  const status = useMemo(() => {
    if (!today) return { total: 0, paid: 0, remaining: 0, items: [] };
    return summarizeInstallments(plans, transactions ?? [], today);
  }, [plans, transactions, today]);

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
                openKeys={openKeys}
                onToggle={toggle}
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
    </main>
  );
}
