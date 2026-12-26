"use client";

import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Filter } from "lucide-react";
import { BankLogo } from "@/component/bank-accounts/bank-logo";
import { PageHeader } from "@/component/page-header";
import { PeriodPicker } from "@/component/period-picker";
import { ProfileButton } from "@/component/profile-button";
import { useApp } from "@/component/providers";
import { CardSkeleton, PageHeaderSkeleton, Skeleton } from "@/component/skeleton";
import { StatsChartDrawer } from "@/component/stats/stats-chart-drawer";
import { StatsCharts } from "@/component/stats-charts";
import { CategoryTxDrawer } from "@/component/stats/category-tx-drawer";
import { StatsModeToggle } from "@/component/stats/stats-mode-toggle";
import { StatsSummary } from "@/component/stats/stats-summary";
import { bankAccountsQuery, statsQuery, transactionsQuery } from "@/utils/queries";
import { categoryTransactions, statsYears } from "@/utils/stats";
import { useJalaliToday } from "@/utils/use-jalali-today";

export function StatsView() {
  const { dict, locale } = useApp();
  const today = useJalaliToday();
  const [year, setYear] = useState<number | null>(null);
  const [month, setMonth] = useState<number | null>(null);
  const [mode, setMode] = useState<"income" | "expense">("expense");
  const [accountId, setAccountId] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [chartOpen, setChartOpen] = useState(false);
  const [chartVisible, setChartVisible] = useState(false);

  useEffect(() => {
    if (!today) return;
    setYear((current) => current ?? today.year);
    setMonth((current) => current ?? today.month);
  }, [today]);

  const accountsQuery = useQuery(bankAccountsQuery());
  const accounts = accountsQuery.data?.accounts ?? [];
  const statsQueryResult = useQuery({
    ...statsQuery(year ?? 0, month ?? 0, accountId),
    enabled: Boolean(year && month != null),
  });
  const transactionsQueryResult = useQuery({
    ...transactionsQuery(year ?? 0, month ?? 0, accountId),
    enabled: Boolean(year && month != null),
  });
  const stats = statsQueryResult.data;
  const years = statsYears(today?.year, stats?.years, year);

  useEffect(() => {
    setDrawerVisible(false);
    setOpenCategory(null);
    setChartOpen(false);
    setChartVisible(false);
  }, [year, month, mode, accountId]);

  function openChartDrawer() {
    setChartOpen(true);
    requestAnimationFrame(() => setChartVisible(true));
  }
  const closeChartDrawer = useCallback(() => {
    setChartVisible(false);
  }, []);

  useEffect(() => {
    if (!chartOpen || chartVisible) return;
    const timer = window.setTimeout(() => setChartOpen(false), 280);
    return () => window.clearTimeout(timer);
  }, [chartOpen, chartVisible]);

  function openCategoryDrawer(category: string) {
    setChartVisible(false);
    setChartOpen(false);
    setOpenCategory(category);
    requestAnimationFrame(() => setDrawerVisible(true));
  }

  const closeCategoryDrawer = useCallback(() => {
    setDrawerVisible(false);
    window.setTimeout(() => setOpenCategory(null), 280);
  }, []);

  if (!today || !year || month == null || !stats) {
    return (
      <main className="px-4 pb-6">
        <PageHeaderSkeleton />
        <div className="mb-4 grid grid-cols-2 gap-2">
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
        </div>
        <div className="mb-4 flex items-center gap-2">
          <Skeleton className="h-11 w-11" />
          <Skeleton className="h-12 flex-1" />
          <Skeleton className="h-11 w-11" />
          <Skeleton className="h-11 w-11" />
        </div>
        <section className="card mb-4 space-y-3 p-5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-3 w-full" />
        </section>
        <CardSkeleton rows={3} />
      </main>
    );
  }

  const categories = mode === "income" ? stats.incomeCategories ?? {} : stats.categories;
  const selectedTransactions = openCategory
    ? categoryTransactions(
        transactionsQueryResult.data?.transactions ?? [],
        openCategory,
        mode,
      )
    : [];
  const selectedTotal = openCategory ? (categories[openCategory] ?? 0) : 0;

  return (
    <main className="px-4 pb-6">
      <PageHeader className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{dict.stats}</h1>
        <div className="flex items-center gap-2">
          {accounts.length > 0 ? (
            <button
              type="button"
              className="card flex h-11 w-11 items-center justify-center"
              aria-label={dict.filterAccounts}
              onClick={() => setFilterOpen(true)}
            >
              <Filter size={18} />
            </button>
          ) : null}
          <ProfileButton />
        </div>
      </PageHeader>
      <StatsModeToggle mode={mode} dict={dict} onChange={setMode} />
      <PeriodPicker
        year={year}
        month={month}
        years={years}
        todayYear={today.year}
        todayMonth={today.month}
        onChange={(nextYear, nextMonth) => {
          setYear(nextYear);
          setMonth(nextMonth);
        }}
      />
      <StatsSummary stats={stats} locale={locale} dict={dict} onOpenChart={openChartDrawer} />
      <StatsCharts section="breakdown" categories={categories} onSelectCategory={openCategoryDrawer} />
      {chartOpen ? <StatsChartDrawer categories={categories} mode={mode} locale={locale} dict={dict}
        visible={chartVisible} onClose={closeChartDrawer} onSelectCategory={openCategoryDrawer} /> : null}
      {openCategory ? (
        <CategoryTxDrawer
          visible={drawerVisible}
          category={openCategory}
          total={selectedTotal}
          transactions={selectedTransactions}
          loading={transactionsQueryResult.isPending && !transactionsQueryResult.data}
          locale={locale}
          dict={dict}
          onClose={closeCategoryDrawer}
        />
      ) : null}
      {filterOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <button type="button" className="absolute inset-0 bg-black/35" aria-label={dict.cancel} onClick={() => setFilterOpen(false)} />
          <div className="relative max-h-[80dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3">
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
            <p className="mb-3 text-lg font-bold">{dict.filterAccounts}</p>
            <div className="space-y-2">
              <button
                type="button"
                aria-pressed={!accountId}
                onClick={() => {
                  setAccountId("");
                  setFilterOpen(false);
                }}
                className={`flex w-full items-center rounded-2xl border px-3 py-3 text-start font-semibold ${
                  !accountId ? "accent-btn border-transparent" : "border-line bg-bg"
                }`}
              >
                {dict.allAccounts}
              </button>
              {accounts.map((account) => {
                const active = accountId === account.id;
                return (
                  <button
                    type="button"
                    key={account.id}
                    aria-pressed={active}
                    onClick={() => {
                      setAccountId(account.id);
                      setFilterOpen(false);
                    }}
                    className={`flex w-full items-center gap-2 rounded-2xl border px-3 py-3 text-start font-semibold ${
                      active ? "accent-btn border-transparent" : "border-line bg-bg"
                    }`}
                  >
                    <BankLogo slug={account.bankSlug} size={28} />
                    {account.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
