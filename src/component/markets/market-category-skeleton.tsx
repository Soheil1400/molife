"use client";

import { useApp } from "@/component/providers";
import { PageHeaderSkeleton, QuoteSkeleton, Skeleton } from "@/component/skeleton";
import type { Locale } from "@/model/constants";

export function goldSectionLabels(locale: Locale) {
  return locale === "fa"
    ? { online: "طلای آنلاین", domestic: "طلا و سکه" }
    : { online: "Online gold", domestic: "Gold and coins" };
}

export function MarketCategorySkeleton({
  market,
  locale,
}: {
  market: "crypto" | "gold";
  locale: Locale;
}) {
  const { online, domestic } = goldSectionLabels(locale);
  const label = locale === "fa" ? "در حال دریافت قیمت‌ها" : "Loading prices";

  return (
    <div role="status" aria-label={label} aria-busy="true">
      <Skeleton className="mb-4 h-3 w-36" />
      {market === "crypto" ? (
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
        </div>
      )}
    </div>
  );
}

export function MarketCategoryRouteLoading({ market }: { market: "crypto" | "gold" }) {
  const { locale } = useApp();
  return (
    <main className="px-4 pb-6">
      <PageHeaderSkeleton />
      <MarketCategorySkeleton market={market} locale={locale} />
    </main>
  );
}
