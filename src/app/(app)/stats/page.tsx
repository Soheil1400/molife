"use client";

import { useEffect, useState } from "react";
import { BanknoteArrowDown, BanknoteArrowUp } from "lucide-react";
import { TX_SAVED_EVENT } from "@/components/add-transaction-drawer";
import { PeriodPicker } from "@/components/period-picker";
import { ProfileButton } from "@/components/profile-button";
import { useApp } from "@/components/providers";
import { CardSkeleton, PageHeaderSkeleton, Skeleton } from "@/components/skeleton";
import { StatsCharts } from "@/components/stats-charts";
import { api } from "@/lib/client";
import { formatToman } from "@/lib/format";
import { useJalaliToday } from "@/lib/use-jalali-today";

type StatsResponse = {
  year: number;
  month: number;
  income: number;
  expense: number;
  monthly: { month: number; income: number; expense: number }[];
  categories: Record<string, number>;
  incomeCategories: Record<string, number>;
  years: number[];
  currentYear: number;
};

export default function StatsPage() {
  const { dict, locale } = useApp();
  const today = useJalaliToday();
  const [year, setYear] = useState<number | null>(null);
  const [month, setMonth] = useState<number | null>(null);
  const [mode, setMode] = useState<"income" | "expense">("expense");
  const [stats, setStats] = useState<StatsResponse | null>(null);

  useEffect(() => {
    if (!today) return;
    setYear((current) => current ?? today.year);
    setMonth((current) => current ?? today.month);
  }, [today]);

  useEffect(() => {
    if (!year || month == null) return;
    const selectedYear = year;
    const selectedMonth = month;
    let cancelled = false;
    function load(reset = true) {
      if (reset) setStats(null);
      const query =
        selectedMonth > 0
          ? `year=${selectedYear}&month=${selectedMonth}`
          : `year=${selectedYear}`;
      api<StatsResponse>(`/api/stats?${query}`).then((data) => {
        if (!cancelled) setStats(data);
      });
    }
    load();
    const onSaved = () => load(false);
    window.addEventListener(TX_SAVED_EVENT, onSaved);
    return () => {
      cancelled = true;
      window.removeEventListener(TX_SAVED_EVENT, onSaved);
    };
  }, [year, month]);

  const years = Array.from(
    new Set(
      [today?.year, today ? today.year - 1 : null, today ? today.year - 2 : null, ...(stats?.years ?? []), year].filter(
        Boolean,
      ) as number[],
    ),
  ).sort((a, b) => b - a);

  if (!today || !year || month == null || !stats) {
    return (
      <main className="px-4 pt-6">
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

  const remaining = stats.income - stats.expense;
  const spentRatio = stats.income > 0 ? Math.min(stats.expense / stats.income, 1) : stats.expense > 0 ? 1 : 0;
  const categories = mode === "income" ? stats.incomeCategories ?? {} : stats.categories;

  return (
    <main className="px-4 pt-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{dict.stats}</h1>
        <ProfileButton />
      </div>
      <div className="mb-4 grid grid-cols-2 gap-2 rounded-lg bg-card p-1">
        {(["income", "expense"] as const).map((item) => (
          <button
            key={item}
            onClick={() => setMode(item)}
            className={`flex items-center justify-center gap-2 rounded-md py-2 text-sm font-semibold ${
              mode === item ? "accent-btn" : "muted"
            }`}
          >
            {item === "income" ? <BanknoteArrowDown size={16} /> : <BanknoteArrowUp size={16} />}
            {item === "income" ? dict.income : dict.spending}
          </button>
        ))}
      </div>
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

      <section className="card mb-4 p-5">
        <p className="muted text-sm">{dict.remaining}</p>
        <p className={`mt-1 text-3xl font-bold ${remaining >= 0 ? "text-income" : "text-danger"}`}>
          {formatToman(remaining, locale)}
        </p>
        <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-bg">
          <div
            className="h-full rounded-full bg-accent"
            style={{ width: `${Math.round(spentRatio * 100)}%` }}
          />
        </div>
        <div className="mt-3 flex items-center justify-between text-sm">
          <p className="flex items-center gap-1.5 font-semibold text-danger">
            <BanknoteArrowUp size={16} />
            {dict.spent}: {formatToman(stats.expense, locale)}
          </p>
          <p className="flex items-center gap-1.5 font-semibold text-income">
            <BanknoteArrowDown size={16} />
            {dict.income}: {formatToman(stats.income, locale)}
          </p>
        </div>
      </section>

      <StatsCharts categories={categories} />
    </main>
  );
}
