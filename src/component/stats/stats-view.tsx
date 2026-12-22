"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/component/page-header";
import { PeriodPicker } from "@/component/period-picker";
import { ProfileButton } from "@/component/profile-button";
import { useApp } from "@/component/providers";
import { CardSkeleton, PageHeaderSkeleton, Skeleton } from "@/component/skeleton";
import { StatsCharts } from "@/component/stats-charts";
import { StatsModeToggle } from "@/component/stats/stats-mode-toggle";
import { StatsSummary } from "@/component/stats/stats-summary";
import { statsQuery } from "@/utils/queries";
import { statsYears } from "@/utils/stats";
import { useJalaliToday } from "@/utils/use-jalali-today";

export function StatsView() {
  const { dict, locale } = useApp();
  const today = useJalaliToday();
  const [year, setYear] = useState<number | null>(null);
  const [month, setMonth] = useState<number | null>(null);
  const [mode, setMode] = useState<"income" | "expense">("expense");

  useEffect(() => {
    if (!today) return;
    setYear((current) => current ?? today.year);
    setMonth((current) => current ?? today.month);
  }, [today]);

  const statsQueryResult = useQuery({
    ...statsQuery(year ?? 0, month ?? 0),
    enabled: Boolean(year && month != null),
  });
  const stats = statsQueryResult.data;
  const years = statsYears(today?.year, stats?.years, year);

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
      <StatsSummary stats={stats} locale={locale} dict={dict} />
      <StatsCharts categories={categories} />
    </main>
  );
}
