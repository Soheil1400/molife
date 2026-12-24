"use client";

import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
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
import { statsQuery, transactionsQuery } from "@/utils/queries";
import { categoryTransactions, statsYears } from "@/utils/stats";
import { useJalaliToday } from "@/utils/use-jalali-today";

export function StatsView() {
  const { dict, locale } = useApp();
  const today = useJalaliToday();
  const [year, setYear] = useState<number | null>(null);
  const [month, setMonth] = useState<number | null>(null);
  const [mode, setMode] = useState<"income" | "expense">("expense");
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [chartOpen, setChartOpen] = useState(false);
  const [chartVisible, setChartVisible] = useState(false);

  useEffect(() => {
    if (!today) return;
    setYear((current) => current ?? today.year);
    setMonth((current) => current ?? today.month);
  }, [today]);

  const statsQueryResult = useQuery({
    ...statsQuery(year ?? 0, month ?? 0),
    enabled: Boolean(year && month != null),
  });
  const transactionsQueryResult = useQuery({
    ...transactionsQuery(year ?? 0, month ?? 0),
    enabled: Boolean(year && month != null),
  });
  const stats = statsQueryResult.data;
  const years = statsYears(today?.year, stats?.years, year);

  useEffect(() => {
    setDrawerVisible(false);
    setOpenCategory(null);
    setChartOpen(false);
    setChartVisible(false);
  }, [year, month, mode]);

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
        <ProfileButton />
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
    </main>
  );
}
