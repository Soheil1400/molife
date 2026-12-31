"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Filter } from "lucide-react";
import { BankLogo } from "@/component/bank-accounts/bank-logo";
import { ReportDateNavigator } from "@/component/stats/report-date-navigator";
import { ReportDatePicker } from "@/component/stats/report-date-picker";
import { PageHeader } from "@/component/page-header";
import { ProfileButton } from "@/component/profile-button";
import { PrivacyToggle } from "@/component/privacy-toggle";
import { useApp } from "@/component/providers";
import { CardSkeleton } from "@/component/skeleton";
import { StatsModeToggle } from "@/component/stats/stats-mode-toggle";
import { StatsSummary } from "@/component/stats/stats-summary";
import { ReportSheet } from "@/component/stats/report-sheet";
import { ReportComparison } from "@/component/stats/report-comparison";
import { ReportBarChart } from "@/component/stats/report-bar-chart";
import { CategoryTxDrawer } from "@/component/stats/category-tx-drawer";
import { TxIcon } from "@/component/tx-icon";
import { useTxCategories } from "@/component/transaction/tx-category-provider";
import { transactionCategoryLabel } from "@/utils/transaction-category";
import { BANK_BALANCE_MASK } from "@/utils/bank-accounts";
import { formatGrouped, formatToman } from "@/utils/format";
import { bankAccountsQuery, reportQuery } from "@/utils/queries";
import { reportBuckets, reportContains, reportRange, reportTxDate, shiftReportRange, type ReportRange } from "@/utils/report-range";
import { useJalaliToday } from "@/utils/use-jalali-today";

const NO_ACCOUNT = "__unassigned__";
type Mode = "income" | "expense";
type Sheet = "date" | "account";

export function StatsView() {
  const { dict, locale, hideBalances } = useApp();
  const fa = locale === "fa";
  const customCategories = useTxCategories();
  const today = useJalaliToday();
  const [selection, setSelection] = useState<ReportRange | null>(null);
  const range = useMemo(() => selection ?? (today ? reportRange("month", today) : null), [selection, today]);
  const [mode, setMode] = useState<Mode>("expense");
  const [account, setAccount] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const accounts = useQuery(bankAccountsQuery()).data?.accounts ?? [];
  const query = useQuery(reportQuery(range));
  const data = query.data;
  const current = data?.transactions ?? [];
  const previous = data?.previous ?? [];
  const match = (tx: { accountId?: string | null }) =>
    !account || (account === NO_ACCOUNT ? !tx.accountId : tx.accountId === account);
  const filtered = current.filter(match);
  const rows = filtered.filter(tx => tx.type === mode);
  const expense = filtered.reduce((sum, tx) => sum + (tx.type === "expense" ? tx.amount : 0), 0);
  const income = filtered.reduce((sum, tx) => sum + (tx.type === "income" ? tx.amount : 0), 0);
  const total = mode === "expense" ? expense : income;
  const prior = previous.filter(tx => tx.type === mode && match(tx)).reduce((sum, tx) => sum + tx.amount, 0);
  const buckets = range ? reportBuckets(range, locale).map(bucket => ({
    ...bucket,
    amount: rows.reduce((sum, tx) => sum + (reportContains(bucket, reportTxDate(tx)) ? tx.amount : 0), 0),
  })) : [];
  const selected = buckets.find(bucket => bucket.id === selectedId);
  const categoryMap = new Map<string, { category: string; amount: number; transactions: typeof rows }>();
  for (const tx of rows) {
    const group = categoryMap.get(tx.category) ?? { category: tx.category, amount: 0, transactions: [] };
    group.amount += tx.amount;
    group.transactions.push(tx);
    categoryMap.set(tx.category, group);
  }
  const categoryGroups = [...categoryMap.values()].sort((a, b) => b.amount - a.amount);
  const openCategoryGroup = openCategory === null ? undefined : categoryMap.get(openCategory);
  const money = (value: number) => hideBalances ? BANK_BALANCE_MASK : formatToman(value, locale);
  const percentFormatter = new Intl.NumberFormat(fa ? "fa-IR" : "en-US", { style: "percent", maximumFractionDigits: 1 });
  const share = (amount: number) => hideBalances ? BANK_BALANCE_MASK : percentFormatter.format(total > 0 ? amount / total : 0);
  const accountLabel = (id: string) => id === NO_ACCOUNT ? (fa ? "بدون حساب" : "No account") : accounts.find(item => item.id === id)?.name ?? (fa ? "حساب حذف‌شده" : "Deleted account");
  const accountIds = [...new Set([...accounts.map(item => item.id), ...[...current, ...previous].map(tx => tx.accountId || NO_ACCOUNT), ...(account ? [account] : [])])];
  const noTransactions = fa ? "در این بازه تراکنشی ثبت نشده" : "No transactions in this period";
  function jumpToChart() {
    document.getElementById("report-chart")?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }
  useEffect(() => {
    if (!data || window.location.hash !== "#report-chart") return;
    const frame = requestAnimationFrame(jumpToChart);
    return () => cancelAnimationFrame(frame);
  }, [data]);

  function changeRange(next: ReportRange) {
    setSelection(next);
    setSelectedId(null);
    setOpenCategory(null);
    setSheet(null);
  }
  function openDate() {
    if (range) setSheet("date");
  }
  function option(label: string, active: boolean, action: () => void, key = label) {
    return <button type="button" key={key} aria-pressed={active} onClick={action}
      className={`w-full rounded-xl border px-3 py-3 text-start text-sm font-semibold ${active ? "accent-btn border-transparent" : "border-line bg-bg"}`}>{label}</button>;
  }

  return <main className="px-4 pb-6">
    <PageHeader className="flex items-center justify-between">
      <h1 className="text-2xl font-bold">{dict.stats}</h1>
      <div className="flex items-center gap-2">
        <button type="button" className="card accent-toggle flex h-11 w-11 items-center justify-center"
          aria-label={dict.filterAccounts} aria-haspopup="dialog" aria-expanded={sheet === "account"} aria-pressed={Boolean(account)}
          onClick={() => setSheet("account")}>
          <Filter size={18} aria-hidden="true" />
        </button>
        <PrivacyToggle /><ProfileButton />
      </div>
    </PageHeader>
    <StatsModeToggle mode={mode} dict={dict} onChange={next => { setMode(next); setSelectedId(null); setOpenCategory(null); }} />
    {range ? <ReportDateNavigator range={range} onOpen={openDate} onChange={changeRange} /> : null}
    {query.isError ? <section className="card p-5 text-center text-sm"><p>{fa ? "دریافت گزارش ناموفق بود" : "Unable to load report"}</p><button type="button" className="accent-btn mt-3 rounded-lg px-4 py-2" onClick={() => query.refetch()}>{fa ? "تلاش دوباره" : "Retry"}</button></section>
      : !data || !range ? <CardSkeleton rows={4} /> : <>
        <StatsSummary stats={{ income, expense }} locale={locale} dict={dict} hidden={hideBalances} onOpenChart={jumpToChart} />
        {expense === 0 && income === 0 ? (
          <section className="card p-5 text-center" aria-label={noTransactions}>
            <p className="text-sm muted">{noTransactions}</p>
            <button type="button" className="accent-btn mt-3 rounded-lg px-4 py-2 text-xs font-semibold" onClick={() => changeRange(shiftReportRange(range, -1))}>{dict.prevPeriod}</button>
            {account ? <button type="button" className="mt-3 block w-full text-xs muted" onClick={() => { setAccount(""); setSelectedId(null); }}>{dict.allAccounts}</button> : null}
          </section>
        ) : (
          <section id="report-chart" className="card scroll-mt-4 p-4" aria-label={fa ? "نمودار گزارش" : "Report chart"}>
            {range.period === "month" || range.period === "year" ? <div className="mb-4 [&>div]:mt-0">
              <ReportComparison current={total} previous={prior} mode={mode} locale={locale} hidden={hideBalances} />
            </div> : null}
            {rows.length === 0 ? <div className="rounded-xl bg-bg px-3 py-6 text-center">
              <p className="text-sm muted">{noTransactions}</p>
              <button type="button" className="accent-btn mt-3 rounded-lg px-4 py-2 text-xs font-semibold" onClick={() => changeRange(shiftReportRange(range, -1))}>{dict.prevPeriod}</button>
              {account ? <button type="button" className="mt-3 block w-full text-xs muted" onClick={() => { setAccount(""); setSelectedId(null); }}>{dict.allAccounts}</button> : null}
            </div> : <>
              <p className="mb-3 text-[11px] muted">{dict.tomanUnit}</p>
              <ReportBarChart buckets={buckets} locale={locale} hidden={hideBalances} selectedId={selectedId} onSelect={id => setSelectedId(current => current === id ? null : id)} />
              {selected ? <div role="status" className="mt-3 rounded-xl bg-bg p-3 text-center text-sm font-bold" aria-live="polite">
                {money(selected.amount)}
              </div> : null}
            </>}
          </section>
        )}
        {rows.length > 0 ? <section className="card mt-3 space-y-3 p-4" aria-label={fa ? "تراکنش‌های بازه" : "Period transactions"}>
          <div className="flex items-center justify-between gap-2 text-sm font-semibold">
            <h2>{fa ? "تراکنش‌های بازه" : "Period transactions"} <span className="muted text-xs">({formatGrouped(rows.length, locale)})</span></h2>
          </div>
          <div className="space-y-2">
            {categoryGroups.map(group => <button key={group.category} type="button" aria-haspopup="dialog"
              onClick={() => setOpenCategory(group.category)}
              className="flex w-full min-w-0 items-center gap-2 rounded-xl bg-bg p-2.5 text-start">
              <TxIcon category={group.category} size={36} colored />
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span data-testid="report-category-top-row" className="flex min-w-0 items-center justify-between gap-2">
                  <span className="min-w-0 truncate text-sm font-medium">{transactionCategoryLabel(group.category, dict, customCategories.get(group.category))}</span>
                  <span className="shrink-0 whitespace-nowrap text-xs font-semibold">{money(group.amount)}</span>
                </span>
                <span data-testid="report-category-bottom-row" className="flex min-w-0 items-center justify-between gap-2">
                  <span data-testid="report-category-count" className="shrink-0 whitespace-nowrap rounded-full bg-card px-1.5 py-0.5 text-[10px] font-semibold muted tabular-nums">{formatGrouped(group.transactions.length, locale)} {dict.transactionCount}</span>
                  <span data-testid="report-category-share" className="shrink-0 whitespace-nowrap rounded-full bg-card px-1.5 py-0.5 text-[11px] font-semibold muted tabular-nums">{share(group.amount)}</span>
                </span>
              </span>
            </button>)}
          </div>
        </section> : null}
      </>}
    {sheet === "date" && range ? <ReportDatePicker range={range} today={today ?? range.start} years={data?.years ?? []}
      onApply={changeRange} onClose={() => setSheet(null)} /> : null}
    {sheet === "account" ? <ReportSheet title={dict.filterAccounts} closeLabel={dict.cancel} onClose={() => setSheet(null)}>
      <div className="space-y-2">
        {option(dict.allAccounts, !account, () => { setAccount(""); setSelectedId(null); setSheet(null); })}
        {accountIds.map(id => {
          const bank = accounts.find(item => item.id === id);
          const active = account === id;
          return <button type="button" key={id} aria-pressed={active} onClick={() => {
            setAccount(id); setSelectedId(null); setSheet(null);
          }} className={`flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-start text-sm font-semibold ${active ? "accent-btn border-transparent" : "border-line bg-bg"}`}>
            {bank ? <BankLogo slug={bank.bankSlug} size={28} /> : null}
            <span className="min-w-0 truncate">{accountLabel(id)}</span>
          </button>;
        })}
      </div>
    </ReportSheet> : null}
    {openCategory !== null ? <CategoryTxDrawer
      visible
      category={openCategory}
      total={openCategoryGroup?.amount ?? 0}
      transactions={openCategoryGroup?.transactions ?? []}
      loading={query.isPending}
      locale={locale}
      dict={dict}
      hidden={hideBalances}
      onClose={() => setOpenCategory(null)}
    /> : null}
  </main>;
}
