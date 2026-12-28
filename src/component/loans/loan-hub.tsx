"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, ChevronLeft, HandCoins } from "lucide-react";
import { BackButton } from "@/component/back-button";
import { PageHeader } from "@/component/page-header";
import { PlusIcon } from "@/component/plus-icon";
import { useApp } from "@/component/providers";
import { Skeleton } from "@/component/skeleton";
import { formatGrouped } from "@/utils/format";
import { loansQuery } from "@/utils/queries";

export function LoanHub() {
  const { dict, locale } = useApp();
  const query = useQuery(loansQuery());
  const data = query.data;
  const activeCount = data ? new Set(data.transactions
    .filter(row => !row.loanPaidAt && row.loanPlanId)
    .map(row => row.loanPlanId)).size : null;
  // Retain access to payment history after the last active loan is repaid.
  const hasLoans = Boolean(data && (data.plans.length || data.transactions.length));
  const cardClass = "card flex min-h-16 w-full items-center gap-3 p-3 text-start";
  const arrowClass = locale === "en" ? "rotate-180 text-muted shrink-0" : "text-muted shrink-0";

  return (
    <main className="px-4 pb-6">
      <PageHeader className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">{dict.loans}</h1>
        <div className="flex items-center gap-2">
          <Link href="/loans/active?add=1" className="accent-btn flex h-11 items-center gap-2 rounded-[14px] px-3 text-sm font-semibold">
            <PlusIcon size={16} />{dict.addLoan}
          </Link>
          <BackButton href="/home" />
        </div>
      </PageHeader>

      <nav aria-label={dict.loans} className="grid gap-3">
        {query.isPending ? (
          <Skeleton className="h-16 w-full rounded-3xl" />
        ) : hasLoans || query.isError ? (
          <Link href="/loans/active" className={cardClass}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-ink">
              <HandCoins size={22} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1 text-sm font-bold">{dict.activeLoans}</span>
            <span className="shrink-0 rounded-full bg-bg px-2.5 py-1 text-xs font-semibold tabular-nums text-ink">
              {activeCount === null ? "—" : formatGrouped(activeCount, locale)}
            </span>
            <ChevronLeft size={17} className={arrowClass} aria-hidden="true" />
          </Link>
        ) : null}
        <Link href="/loans/guide" className={cardClass}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-bg text-ink">
            <BookOpen size={22} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1 text-sm font-bold">{dict.loanGuideMenu}</span>
          <ChevronLeft size={17} className={arrowClass} aria-hidden="true" />
        </Link>
      </nav>
    </main>
  );
}
