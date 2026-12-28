"use client";

import { useApp } from "@/component/providers";
import { PageHeaderSkeleton, QuoteSkeleton, Skeleton } from "@/component/skeleton";
import type { Locale } from "@/model/constants";
import { goldSectionLabels, type MarketPage, type PreciousMetal } from "@/utils/market-pages";

export function MarketCategorySkeleton({
  market,
  locale,
  metal,
}: {
  market: MarketPage;
  locale: Locale;
  metal?: PreciousMetal;
}) {
  const { online, domestic, funds, silver } = goldSectionLabels(locale);
  const label = locale === "fa" ? "در حال دریافت قیمت‌ها" : "Loading prices";

  if (market === "gold" && !metal) return (
    <div role="status" aria-label={label} aria-busy="true">
      <Skeleton className="mb-4 h-12 w-full rounded-2xl" />
      <div className="grid grid-cols-1 gap-3">
        <Skeleton className="h-[80px] w-full rounded-2xl" />
        <Skeleton className="h-[80px] w-full rounded-2xl" />
      </div>
    </div>
  );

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
      {market === "iran" ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }, (_, index) => (
            <div key={index} className="card flex items-center gap-3 p-4">
              <Skeleton className="h-10 w-10 rounded-xl" />
              <Skeleton className="h-4 w-28" />
              <Skeleton className="ms-auto h-6 w-16 rounded-full" />
            </div>
          ))}
        </div>
      ) : market !== "gold" ? (
        <QuoteSkeleton count={6} />
      ) : (
        <div className="space-y-6">
          {metal === "silver" ? <>
            <section aria-label={silver} className="space-y-3">
              <h2 className="text-base font-bold">{silver}</h2>
              <QuoteSkeleton count={3} />
            </section>
            <section aria-label={locale === "fa" ? "صندوق‌های نقره" : "Silver funds"} className="space-y-3">
              <h2 className="text-base font-bold">{locale === "fa" ? "صندوق‌های نقره" : "Silver funds"}</h2>
              <QuoteSkeleton count={3} />
            </section>
          </> : <>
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
          </>}
        </div>
      )}
    </div>
  );
}

export function MarketCategoryRouteLoading({ market, metal }: { market: MarketPage; metal?: PreciousMetal }) {
  const { locale } = useApp();
  return (
    <main className="px-4 pb-6">
      <PageHeaderSkeleton />
      <MarketCategorySkeleton market={market} locale={locale} metal={metal} />
    </main>
  );
}
