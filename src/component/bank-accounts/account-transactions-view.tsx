"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Filter } from "lucide-react";
import { BackButton } from "@/component/back-button";
import { JalaliDateField } from "@/component/jalali-date-field";
import { PageHeader } from "@/component/page-header";
import { useApp } from "@/component/providers";
import { CardSkeleton, PageHeaderSkeleton, Skeleton } from "@/component/skeleton";
import { TxRow } from "@/component/transaction/tx-row";
import type { AccountTxRangeKey, JalaliParts } from "@/utils/account-tx-range";
import { api } from "@/utils/client";
import { formatJalaliMonthYear } from "@/utils/jalali";
import { accountTransactionsPath, bankAccountsQuery, queryKeys, type AccountTxPage } from "@/utils/queries";
import { useJalaliToday } from "@/utils/use-jalali-today";
import type { HomeTx } from "@/model/query";

const RANGES: AccountTxRangeKey[] = ["all", "day", "week", "month", "year", "custom"];

function groupByMonth(transactions: HomeTx[]) {
  const groups: { key: string; year: number; month: number; items: HomeTx[] }[] = [];
  for (const tx of transactions) {
    const key = `${tx.jalaliYear}-${tx.jalaliMonth}`;
    const last = groups[groups.length - 1];
    if (last?.key === key) last.items.push(tx);
    else groups.push({ key, year: tx.jalaliYear, month: tx.jalaliMonth, items: [tx] });
  }
  return groups;
}

export function AccountTransactionsView({ accountId }: { accountId: string }) {
  const { dict, locale } = useApp();
  const today = useJalaliToday();
  const accountsQuery = useQuery(bankAccountsQuery());
  const account = accountsQuery.data?.accounts.find((item) => item.id === accountId);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterStep, setFilterStep] = useState<"list" | "range">("list");
  const [range, setRange] = useState<AccountTxRangeKey>("all");
  const [from, setFrom] = useState<JalaliParts | null>(null);
  const [to, setTo] = useState<JalaliParts | null>(null);
  const sentinel = useRef<HTMLDivElement | null>(null);
  const fromDate = from ?? today;
  const toDate = to ?? today;
  const rtl = locale === "fa";

  const fromKey = fromDate ? `${fromDate.year}-${fromDate.month}-${fromDate.day}` : "";
  const toKey = toDate ? `${toDate.year}-${toDate.month}-${toDate.day}` : "";
  const query = useInfiniteQuery({
    queryKey: queryKeys.accountTransactions(accountId, range, fromKey, toKey),
    queryFn: ({ pageParam }) =>
      api<AccountTxPage>(accountTransactionsPath(accountId, pageParam, range, fromDate, toDate)),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) =>
      lastPage.hasMore ? pages.reduce((sum, page) => sum + page.transactions.length, 0) : undefined,
    enabled: Boolean(accountId) && (range !== "custom" || Boolean(fromDate && toDate)),
  });

  const transactions = useMemo(
    () => query.data?.pages.flatMap((page) => page.transactions) ?? [],
    [query.data?.pages],
  );
  const groups = useMemo(() => groupByMonth(transactions), [transactions]);

  useEffect(() => {
    const node = sentinel.current;
    if (!node) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && query.hasNextPage && !query.isFetchingNextPage) {
        void query.fetchNextPage();
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [query]);

  function openFilter() {
    setFilterStep(range === "custom" ? "range" : "list");
    setFilterOpen(true);
  }

  function pickRange(next: AccountTxRangeKey) {
    if (next === "custom") {
      setRange("custom");
      setFrom(fromDate);
      setTo(toDate);
      setFilterStep("range");
      return;
    }
    setRange(next);
    setFilterOpen(false);
    setFilterStep("list");
  }

  const rangeLabel: Record<AccountTxRangeKey, string> = {
    all: dict.allTransactions,
    day: dict.filterDaily,
    week: dict.filterWeekly,
    month: dict.filterMonthly,
    year: dict.filterYearly,
    custom: dict.customRange,
  };

  if (!today || accountsQuery.isPending) {
    return (
      <main className="px-4 pb-8">
        <PageHeaderSkeleton />
        <CardSkeleton rows={6} />
      </main>
    );
  }

  return (
    <main className="px-4 pb-8">
      <PageHeader className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <BackButton href="/bank-accounts" />
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold">{dict.accountTxDetails}</h1>
            <p className="muted truncate text-xs">{account?.name ?? dict.bankAccounts}</p>
          </div>
        </div>
        <button
          type="button"
          className="card flex h-11 w-11 items-center justify-center"
          aria-label={dict.filterTransactions}
          onClick={openFilter}
        >
          <Filter size={18} />
        </button>
      </PageHeader>

      {query.isError ? <p className="mb-4 text-sm text-danger" role="alert">{dict.error}</p> : null}

      {query.isPending ? (
        <CardSkeleton rows={6} />
      ) : transactions.length === 0 ? (
        <p className="muted text-sm">{dict.emptyAccountHistory}</p>
      ) : (
        <div className="space-y-3">
          {groups.map((group) => (
            <section key={group.key} className="card px-3 py-2">
              <p className="mb-2 text-xs font-semibold">{formatJalaliMonthYear(group.year, group.month, locale)}</p>
              <div className="space-y-2">
                {group.items.map((tx) => (
                  <TxRow
                    key={tx.id}
                    tx={
                      tx.type === "transfer"
                        ? {
                            ...tx,
                            name: tx.toAccountId === accountId ? dict.incomingTransfer : dict.outgoingTransfer,
                          }
                        : tx
                    }
                    locale={locale}
                    dict={dict}
                    compact
                    iconSize={36}
                    amountClassName="text-sm font-semibold"
                  />
                ))}
              </div>
            </section>
          ))}
          {query.isFetchingNextPage ? <Skeleton className="h-12" /> : null}
          <div ref={sentinel} className="h-4" />
        </div>
      )}

      {filterOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <button type="button" className="absolute inset-0 bg-black/35" aria-label={dict.cancel} onClick={() => setFilterOpen(false)} />
          <div className="relative max-h-[80dvh] w-full max-w-[430px] overflow-hidden rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3">
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
            <div className="overflow-hidden">
              <div
                className="flex items-start transition-transform duration-300 ease-out"
                style={{
                  width: "200%",
                  transform: filterStep === "range" ? `translateX(${rtl ? "50%" : "-50%"})` : "translateX(0)",
                }}
              >
                <div className="w-1/2 pe-1">
                  <p className="mb-3 text-lg font-bold">{dict.filterTransactions}</p>
                  <div className="space-y-2">
                    {RANGES.map((item) => (
                      <button
                        type="button"
                        key={item}
                        aria-pressed={range === item}
                        onClick={() => pickRange(item)}
                        className={`flex w-full items-center rounded-2xl border px-3 py-3 text-start font-semibold ${
                          range === item ? "accent-btn border-transparent" : "border-line bg-bg"
                        }`}
                      >
                        {rangeLabel[item]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="w-1/2 ps-1">
                  <div className="mb-3 flex items-center gap-3">
                    <BackButton onClick={() => setFilterStep("list")} />
                    <p className="text-lg font-bold">{dict.customRange}</p>
                  </div>
                  {fromDate && toDate ? (
                    <div className="space-y-3">
                      <JalaliDateField
                        year={fromDate.year}
                        month={fromDate.month}
                        day={fromDate.day}
                        today={today}
                        allowFuture
                        label={dict.fromDate}
                        onChange={setFrom}
                      />
                      <JalaliDateField
                        year={toDate.year}
                        month={toDate.month}
                        day={toDate.day}
                        today={today}
                        allowFuture
                        label={dict.toDate}
                        onChange={setTo}
                      />
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
