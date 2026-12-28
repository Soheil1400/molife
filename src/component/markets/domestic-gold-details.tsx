"use client";

import { useQuery } from "@tanstack/react-query";
import type { Locale } from "@/model/constants";
import type { MarketQuote } from "@/model/market";
import { formatToman } from "@/utils/format";
import { calculateDomesticGoldValuation, calculateDomesticSilverValuation } from "@/utils/gold-valuation";
import { GoldPremiumValue } from "@/component/markets/gold-bubble-card";
import { marketsQuery } from "@/utils/queries";

export function DomesticGoldDetails({
  quote,
  locale,
  prices,
}: {
  quote: MarketQuote;
  locale: Locale;
  prices?: ReadonlyMap<string, MarketQuote>;
}) {
  const fa = locale === "fa";
  const silver = quote.id === "silver999";
  const metal = silver ? "silver" : "gold";
  const referenceQuery = useQuery({ ...marketsQuery([metal, "fx_usd"]), enabled: !prices });
  const global = prices ? prices.get(metal) : referenceQuery.data?.quotes.find((entry) => entry.id === metal);
  const dollar = prices ? prices.get("fx_usd") : referenceQuery.data?.quotes.find((entry) => entry.id === "fx_usd");
  const result = !prices && referenceQuery.isError ? null : (silver ? calculateDomesticSilverValuation(quote, global, dollar) : calculateDomesticGoldValuation(quote, global, dollar));
  const pending = !prices && referenceQuery.isPending;
  const title = silver ? (fa ? "ارزش‌گذاری نقره" : "Silver valuation") : (fa ? "ارزش‌گذاری طلا و سکه" : "Gold valuation");

  return (
    <section aria-label={title} aria-busy={pending} className="mb-4 rounded-xl bg-bg p-3">
      <h3 className="mb-2 text-xs font-bold">{title}</h3>
      <dl className="flex flex-wrap gap-2 text-[10px]">
        <div className="flex-[1_1_auto] rounded-lg bg-card p-2">
          <dt className="muted leading-4">{fa ? "حباب" : "Premium"}</dt>
          <dd className="mt-1"><GoldPremiumValue result={result} locale={locale} compact /></dd>
        </div>
        <div className="flex-[1_1_auto] rounded-lg bg-card p-2">
          <dt className="muted leading-4">{fa ? "دلار محاسباتی" : "Implied dollar rate"}</dt>
          <dd className="mt-1 text-[11px] font-bold tabular-nums">{result ? formatToman(result.impliedDollar, locale) : "—"}</dd>
        </div>
      </dl>
      <p className="muted mt-2 text-[10px]">
        {pending ? (fa ? "در حال دریافت قیمت مرجع…" : "Loading reference prices…")
          : !result ? (fa ? "برای محاسبه، قیمت معتبر نماد، اونس جهانی و دلار آزاد لازم است." : "Current symbol, global metal and USD prices are required.")
          : silver ? (fa ? "برآورد هر گرم نقره ۹۹۹ با اونس جهانی و دلار آزاد؛ بدون کارمزد." : "Estimated per gram of 999 silver from global silver and free-market USD/Toman; excludes fees.")
          : (fa ? "برآورد بر اساس وزن طلای خالص، اونس جهانی و نرخ دلار آزاد به تومان؛ بدون هزینه ضرب یا کارمزد." : "Estimate from fine-gold weight, global gold and free-market USD/Toman; excludes minting costs and fees.")}
      </p>
    </section>
  );
}
