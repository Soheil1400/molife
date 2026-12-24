"use client";

import { useApp } from "@/component/providers";
import { PageHeaderSkeleton, QuoteSkeleton, Skeleton } from "@/component/skeleton";
import type { Locale } from "@/model/constants";
import { goldSectionLabels, type MarketPage } from "@/utils/market-pages";

export function MarketCategorySkeleton({
  market,
  locale,
}: {
  market: MarketPage;
  locale: Locale;
}) {
  const { online, domestic, funds } = goldSectionLabels(locale);
  const label = locale === "fa" ? "در حال دریافت قیمت‌ها" : "Loading prices";

  return (
    <div role="status" aria-label={label} aria-busy="true">
      {market === "gold" || market === "iran" ? (
        <div className="card mb-4 space-y-3 p-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-6 w-40" />
          <div className="grid grid-cols-2 gap-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      ) : null}
      <Skeleton className="mb-4 h-3 w-36" />
      {market !== "gold" ? (
        <QuoteSkeleton count={6} />
      ) : (
        <div className="space-y-6">
          <section aria-label={online} className="space-y-3">
            <h2 className="text-base font-bold">{online}</h2>
            <QuoteSkeleton count={3} />
          </section>
          <section aria-label={domestic} className="space-y-3">
            <h2 className="text-base font-bold">{domestic}</h2>
            <QuoteSkeleton count={3} />
          </section>
          <section aria-label={funds} className="space-y-3">
            <h2 className="text-base font-bold">{funds}</h2>
            <QuoteSkeleton count={3} />
          </section>
        </div>
      )}
    </div>
  );
}

export function MarketCategoryRouteLoading({ market }: { market: MarketPage }) {
  const { locale } = useApp();
  return (
    <main className="px-4 pb-6">
      <PageHeaderSkeleton />
      <MarketCategorySkeleton market={market} locale={locale} />
    </main>
  );
}
