"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, HandCoins, Wallet } from "lucide-react";
import { BrandLogo } from "@/component/brand-logo";
import { HomeSummary } from "@/component/home/home-summary";
import { HomeTxList } from "@/component/home/home-tx-list";
import { PageHeader } from "@/component/page-header";
import { ProfileButton } from "@/component/profile-button";
import { useApp } from "@/component/providers";
import { CardSkeleton, Skeleton } from "@/component/skeleton";
import { sumLiveValue } from "@/utils/assets";
import { sumByType } from "@/utils/home";
import { assetsQuery, profileQuery, transactionsQuery } from "@/utils/queries";
import { formatJalaliMonthYear } from "@/utils/jalali";
import { welcomeTitle } from "@/utils/profile";
import { useJalaliToday } from "@/utils/use-jalali-today";

export function HomeView() {
  const { dict, locale } = useApp();
  const today = useJalaliToday();
  const transactionsQueryResult = useQuery({
    ...transactionsQuery(today?.year ?? 0, today?.month ?? 0),
    enabled: Boolean(today),
  });
  const assetsQueryResult = useQuery(assetsQuery());
  const profileQueryResult = useQuery(profileQuery());

  const transactions = transactionsQueryResult.data?.transactions ?? [];
  const totalAssets = sumLiveValue(assetsQueryResult.data?.assets ?? []);
  const profile = profileQueryResult.data?.profile;
  const loading =
    !today ||
    transactionsQueryResult.isPending ||
    assetsQueryResult.isPending ||
    profileQueryResult.isPending;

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
          {profileQueryResult.isPending ? (
            <div className="space-y-1">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-20" />
            </div>
          ) : (
            <div>
              <h1 className="text-sm font-bold leading-snug">
                {welcomeTitle(profile?.firstName ?? "", locale, dict.appName)}
              </h1>
              <p className="muted mt-0.5 text-xs">
                {formatJalaliMonthYear(today.year, today.month, locale)}
              </p>
            </div>
          )}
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
          <div className="mb-4 grid grid-cols-2 gap-3">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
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
            goalAmount={profile?.goalAmount ?? null}
          />

          <div className="mb-4 grid grid-cols-2 gap-3">
            <Link
              href="/installments"
              className="card flex items-center justify-between p-4"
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
            <Link href="/loans" className="card flex items-center justify-between p-4">
              <span className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-bg">
                  <HandCoins size={20} />
                </span>
                <span className="font-semibold">{dict.loans}</span>
              </span>
              <ChevronLeft
                size={18}
                className={`muted ${locale === "en" ? "rotate-180" : ""}`}
              />
            </Link>
          </div>

          <HomeTxList transactions={transactions} locale={locale} dict={dict} />
        </>
      )}
    </main>
  );
}
