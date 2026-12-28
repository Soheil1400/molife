"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Filter } from "lucide-react";
import { BackButton } from "@/component/back-button";
import { ReportDatePicker } from "@/component/stats/report-date-picker";
import { ReportDateNavigator } from "@/component/stats/report-date-navigator";
import { PageHeader } from "@/component/page-header";
import { useApp } from "@/component/providers";
import { CardSkeleton, PageHeaderSkeleton, Skeleton } from "@/component/skeleton";
import { TxRow } from "@/component/transaction/tx-row";
import { reportDateText, type ReportRange } from "@/utils/report-range";
import { api } from "@/utils/client";
import { formatJalaliMonthYear } from "@/utils/jalali";
import { accountTransactionsPath, bankAccountsQuery, queryKeys, type AccountTxPage } from "@/utils/queries";
import { useJalaliToday } from "@/utils/use-jalali-today";
import type { HomeTx } from "@/model/query";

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
  const [range, setRange] = useState<ReportRange | null>(null);
  const sentinel = useRef<HTMLDivElement | null>(null);
  const fromKey = range ? reportDateText(range.start) : "";
  const toKey = range ? reportDateText(range.end) : "";
  const rangeKey = range?.period ?? "all";
  const query = useInfiniteQuery({
    queryKey: queryKeys.accountTransactions(accountId, rangeKey, fromKey, toKey),
    queryFn: ({ pageParam, signal }) =>
      api<AccountTxPage>(accountTransactionsPath(accountId, pageParam, rangeKey, range?.start, range?.end), { signal }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) =>
      lastPage.hasMore ? pages.reduce((sum, page) => sum + page.transactions.length, 0) : undefined,
    enabled: Boolean(accountId),
  });

  const transactions = useMemo(
    () => query.data?.pages.flatMap((page) => page.transactions) ?? [],
    [query.data?.pages],
  );
  const groups = useMemo(() => groupByMonth(transactions), [transactions]);

  useEffect(() => {
    const node = sentinel.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && query.hasNextPage && !query.isFetchingNextPage) {
        void query.fetchNextPage();
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [query]);

  function applyRange(next: ReportRange | null) {
    setRange(next);
    setFilterOpen(false);
  }
  function openFilter() {
    setFilterOpen(true);
  }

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
          className="card accent-toggle flex h-11 w-11 items-center justify-center"
          aria-label={dict.filterTransactions} aria-haspopup="dialog" aria-expanded={filterOpen} aria-pressed={Boolean(range)}
          onClick={openFilter}
        >
          <Filter size={18} />
        </button>
      </PageHeader>
      <ReportDateNavigator range={range} onOpen={openFilter} onChange={applyRange} />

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

      {filterOpen ? <ReportDatePicker range={range} today={today}
        years={query.data?.pages[0]?.years ?? []} title={dict.filterTransactions}
        onApply={applyRange} onAll={() => applyRange(null)} onClose={() => setFilterOpen(false)} /> : null}
    </main>
  );
}
