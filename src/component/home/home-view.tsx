"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, Wallet } from "lucide-react";
import { BrandLogo } from "@/component/brand-logo";
import { HomeSummary } from "@/component/home/home-summary";
import { HomeTxList } from "@/component/home/home-tx-list";
import { PageHeader } from "@/component/page-header";
import { ProfileButton } from "@/component/profile-button";
import { useApp } from "@/component/providers";
import { CardSkeleton, Skeleton } from "@/component/skeleton";
import { sumLiveValue } from "@/utils/assets";
import { sumByType } from "@/utils/home";
import { assetsQuery, transactionsQuery } from "@/utils/queries";
import { useJalaliToday } from "@/utils/use-jalali-today";

export function HomeView() {
  const { dict, locale } = useApp();
  const today = useJalaliToday();
  const transactionsQueryResult = useQuery({
    ...transactionsQuery(today?.year ?? 0, today?.month ?? 0),
    enabled: Boolean(today),
  });
  const assetsQueryResult = useQuery(assetsQuery());

  const transactions = transactionsQueryResult.data?.transactions ?? [];
  const totalAssets = sumLiveValue(assetsQueryResult.data?.assets ?? []);
  const loading =
    !today || transactionsQueryResult.isPending || assetsQueryResult.isPending;

  const income = sumByType(transactions, "income");
  const expense = sumByType(transactions, "expense");

  if (!today) {
    return (
      <main className="px-4">
        <PageHeader className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="h-11 w-11 rounded-xl" />
            <Skeleton className="h-7 w-28" />
          </div>
          <Skeleton className="h-11 w-11 rounded-lg" />
        </PageHeader>
        <section className="card mb-4 space-y-4 p-5">
          <Skeleton className="h-8 w-44" />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        </section>
        <CardSkeleton rows={4} />
      </main>
    );
  }

  return (
    <main className="px-4 pb-6">
      <PageHeader className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BrandLogo size={44} />
          <h1 className="text-2xl font-bold">{dict.appName}</h1>
        </div>
        <ProfileButton />
      </PageHeader>

      {loading ? (
        <>
          <section className="card mb-4 space-y-4 p-5">
            <Skeleton className="h-8 w-44" />
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </div>
          </section>
          <Skeleton className="mb-4 h-16" />
          <CardSkeleton rows={4} />
        </>
      ) : (
        <>
          <HomeSummary
            totalAssets={totalAssets}
            income={income}
            expense={expense}
            locale={locale}
            dict={dict}
          />

          <Link
            href="/installments"
            className="card mb-4 flex items-center justify-between p-4"
          >
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-bg">
                <Wallet size={20} />
              </span>
              <span className="font-semibold">{dict.installments}</span>
            </span>
            <ChevronLeft
              size={18}
              className={`muted ${locale === "en" ? "rotate-180" : ""}`}
            />
          </Link>

          <HomeTxList transactions={transactions} locale={locale} dict={dict} />
        </>
      )}
    </main>
  );
}
