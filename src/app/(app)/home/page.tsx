"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowDownLeft, ArrowUpRight, ChevronLeft, Wallet } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { ProfileButton } from "@/components/profile-button";
import { ProviderIcon } from "@/components/provider-icon";
import { useApp } from "@/components/providers";
import { CardSkeleton, Skeleton } from "@/components/skeleton";
import { TxIcon } from "@/components/tx-icon";
import { TX_SAVED_EVENT } from "@/components/add-transaction-drawer";
import { api } from "@/lib/client";
import { formatPlainNumber, formatToman } from "@/lib/format";
import { monthLabel } from "@/lib/jalali";
import { useJalaliToday } from "@/lib/use-jalali-today";

type Tx = {
  id: string;
  type: "income" | "expense";
  name: string;
  amount: number;
  category: string;
  jalaliYear: number;
  jalaliMonth: number;
  jalaliDay: number;
  provider: string | null;
  installmentIndex: number | null;
  installmentCount: number | null;
};

type Asset = {
  liveValue: number;
};

export default function HomePage() {
  const { dict, locale } = useApp();
  const today = useJalaliToday();
  const [transactions, setTransactions] = useState<Tx[]>([]);
  const [totalAssets, setTotalAssets] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!today) return;
    const year = today.year;
    const month = today.month;
    let cancelled = false;
    function load(showLoading = true) {
      if (showLoading) setLoading(true);
      Promise.all([
        api<{ transactions: Tx[] }>(
          `/api/transactions?year=${year}&month=${month}`,
        ),
        api<{ assets: Asset[] }>("/api/assets"),
      ])
        .then(([txData, assetData]) => {
          if (cancelled) return;
          setTransactions(txData.transactions);
          setTotalAssets(
            assetData.assets.reduce((sum, asset) => sum + asset.liveValue, 0),
          );
        })
        .catch(() => {
          if (cancelled) return;
          setTransactions([]);
          setTotalAssets(0);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }
    load();
    const onSaved = () => load(false);
    window.addEventListener(TX_SAVED_EVENT, onSaved);
    return () => {
      cancelled = true;
      window.removeEventListener(TX_SAVED_EVENT, onSaved);
    };
  }, [today]);

  const income = transactions
    .filter((tx) => tx.type === "income")
    .reduce((sum, tx) => sum + tx.amount, 0);
  const expense = transactions
    .filter((tx) => tx.type === "expense")
    .reduce((sum, tx) => sum + tx.amount, 0);

  if (!today) {
    return (
      <main className="px-4 pt-6">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="h-11 w-11 rounded-xl" />
            <Skeleton className="h-7 w-28" />
          </div>
          <Skeleton className="h-11 w-11 rounded-lg" />
        </div>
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
    <main className="px-4 pt-6">
      <header className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BrandLogo size={44} />
          <h1 className="text-2xl font-bold">{dict.appName}</h1>
        </div>
        <ProfileButton />
      </header>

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
          <section className="card mb-4 p-5">
            <p className="text-3xl font-bold">{formatToman(totalAssets, locale)}</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-bg p-3">
                <div className="mb-2 flex items-center gap-2 text-income">
                  <ArrowDownLeft size={16} />
                  <span className="text-xs">{dict.monthIncome}</span>
                </div>
                <p className="font-semibold text-income">{formatToman(income, locale)}</p>
              </div>
              <div className="rounded-lg bg-bg p-3">
                <div className="mb-2 flex items-center gap-2 text-danger">
                  <ArrowUpRight size={16} />
                  <span className="text-xs">{dict.monthExpense}</span>
                </div>
                <p className="font-semibold text-danger">{formatToman(expense, locale)}</p>
              </div>
            </div>
          </section>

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

          <section className="card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold">{dict.recent}</h2>
              <Link href="/stats" className="text-sm muted">
                {dict.seeAll}
              </Link>
            </div>
            {transactions.length === 0 ? (
              <p className="muted text-sm">{dict.emptyTx}</p>
            ) : null}
            <div className="space-y-3">
              {transactions.slice(0, 8).map((tx) => (
                <div key={tx.id} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {tx.provider ? (
                      <ProviderIcon provider={tx.provider} size={44} />
                    ) : (
                      <TxIcon category={tx.category} colored />
                    )}
                    <div>
                      <p className="font-medium">{tx.name}</p>
                      <p className="muted text-xs">
                        {tx.provider
                          ? `${dict[tx.provider as keyof typeof dict] ?? tx.provider} · ${dict.installmentOf} ${formatPlainNumber(tx.installmentIndex ?? 1, locale)}/${formatPlainNumber(tx.installmentCount ?? 1, locale)}`
                          : (dict[tx.category as keyof typeof dict] ?? tx.category)}{" "}
                        · {formatPlainNumber(tx.jalaliDay, locale)}{" "}
                        {monthLabel(tx.jalaliMonth, locale)}
                      </p>
                    </div>
                  </div>
                  <p
                    className={`font-semibold ${
                      tx.type === "income" ? "text-income" : "text-danger"
                    }`}
                  >
                    {tx.type === "income" ? "+" : "-"}
                    {formatToman(tx.amount, locale)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
