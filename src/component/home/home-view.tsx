"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ClipboardList, HandCoins, Landmark, TrendingUp, Wallet } from "lucide-react";
import { BrandLogo } from "@/component/brand-logo";
import { HomeSummary } from "@/component/home/home-summary";
import { PageHeader } from "@/component/page-header";
import { ProfileButton } from "@/component/profile-button";
import { useApp } from "@/component/providers";
import { Skeleton } from "@/component/skeleton";
import { sumLiveValue } from "@/utils/assets";
import { sumByType } from "@/utils/home";
import { BANK_BALANCE_MASK, formatBankBalance, sumBankBalances } from "@/utils/bank-accounts";
import { assetsQuery, bankAccountsQuery, profileQuery, transactionsQuery } from "@/utils/queries";
import { formatJalaliMonthYear } from "@/utils/jalali";
import { welcomeTitle } from "@/utils/profile";
import { useJalaliToday } from "@/utils/use-jalali-today";

export function HomeView() {
  const { dict, locale, hideBalances } = useApp();
  const today = useJalaliToday();
  const transactionsQueryResult = useQuery({
    ...transactionsQuery(today?.year ?? 0, today?.month ?? 0),
    enabled: Boolean(today),
  });
  const assetsQueryResult = useQuery(assetsQuery());
  const profileQueryResult = useQuery(profileQuery());
  const bankAccountsQueryResult = useQuery(bankAccountsQuery());

  const transactions = transactionsQueryResult.data?.transactions ?? [];
  const totalAssets = sumLiveValue(assetsQueryResult.data?.assets ?? []);
  const profile = profileQueryResult.data?.profile;
  const loading =
    !today ||
    transactionsQueryResult.isPending ||
    assetsQueryResult.isPending ||
    profileQueryResult.isPending ||
    bankAccountsQueryResult.isPending;

  const income = sumByType(transactions, "income");
  const expense = sumByType(transactions, "expense");

  const missing = [transactionsQueryResult, assetsQueryResult, profileQueryResult, bankAccountsQueryResult]
    .some(query => query.isError && !query.data);
  if (missing) return (
    <main className="px-4 pb-6">
      <PageHeader className="flex items-center justify-between"><h1 className="text-xl font-bold">{dict.home}</h1><ProfileButton /></PageHeader>
      <section className="card p-5 text-center text-sm" role="alert">
        {locale === "fa" ? "اطلاعات کامل در دسترس نیست؛ پس از اتصال دوباره تلاش کن." : "Complete data is unavailable. Try again when connected."}
      </section>
    </main>
  );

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
        <Skeleton className="mb-4 h-[76px]" />
        <div className="mb-4 grid grid-cols-3 gap-2">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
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
          <Skeleton className="mb-4 h-[76px]" />
          <div className="mb-4 grid grid-cols-3 gap-2">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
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
            hidden={hideBalances}
            showPrivacyToggle
          />

          <Link href="/bank-accounts" className="card mb-4 flex items-center gap-3 p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-bg">
              <Landmark size={20} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold">{dict.bankAccounts}</span>
              <span className="muted mt-0.5 block text-xs">
                {hideBalances
                  ? BANK_BALANCE_MASK
                  : `${formatBankBalance(sumBankBalances(bankAccountsQueryResult.data?.accounts ?? []), locale)} ${dict.tomanUnit}`}
              </span>
            </span>
          </Link>

          <div className="mb-4 grid grid-cols-3 gap-2">
            {[
              { href: "/installments", label: dict.installments, Icon: Wallet },
              { href: "/loans", label: dict.loans, Icon: HandCoins },
              { href: "/debts", label: dict.debts, Icon: ClipboardList },
            ].map(({ href, label, Icon }) => (
              <Link key={href} href={href} className="card flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 px-1 py-2 text-center">
                <Icon size={18} aria-hidden="true" />
                <span className="text-[11px] leading-4 font-semibold">{label}</span>
              </Link>
            ))}
          </div>

          <Link href="/daily-yield" className="card mb-4 flex items-center gap-3 p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-bg">
              <TrendingUp size={20} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold">{locale === "fa" ? "سود روزشمار" : "Daily yield"}</span>
              <span className="muted mt-0.5 block text-xs">
                {locale === "fa" ? "مقایسه طرح‌ها و شبیه‌ساز سود" : "Compare plans & profit simulator"}
              </span>
            </span>
          </Link>
        </>
      )}
    </main>
  );
}
