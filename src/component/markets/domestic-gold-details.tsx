"use client";

import { useQuery } from "@tanstack/react-query";
import type { Locale } from "@/model/constants";
import type { MarketQuote } from "@/model/market";
import { formatPercent, formatToman } from "@/utils/format";
import { calculateDomesticGoldValuation } from "@/utils/gold-valuation";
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
  const referenceQuery = useQuery({ ...marketsQuery(["gold", "fx_usd"]), enabled: !prices });
  const global = prices ? prices.get("gold") : referenceQuery.data?.quotes.find((entry) => entry.id === "gold");
  const dollar = prices ? prices.get("fx_usd") : referenceQuery.data?.quotes.find((entry) => entry.id === "fx_usd");
  const result = !prices && referenceQuery.isError ? null : calculateDomesticGoldValuation(quote, global, dollar);
  const pending = !prices && referenceQuery.isPending;
  const title = fa ? "ارزش‌گذاری طلا و سکه" : "Gold valuation";
  const tone = result && result.bubble > 0 ? "text-danger" : result && result.bubble < 0 ? "text-income" : "text-ink";

  return (
    <section aria-label={title} aria-busy={pending} className="mb-4 rounded-xl bg-bg p-3">
      <h3 className="mb-2 text-xs font-bold">{title}</h3>
      <dl className="grid grid-cols-2 gap-2 text-[10px]">
        <div className="rounded-lg bg-card p-2">
          <dt className="muted leading-4">{fa ? "حباب" : "Premium"}</dt>
          <dd className={`mt-1 text-[11px] font-bold tabular-nums ${tone}`}>
            {result ? formatToman(result.bubble, locale) : "—"}
          </dd>
          {result ? <dd className={`mt-1 tabular-nums ${tone}`}>{formatPercent(result.bubblePercent, locale)}</dd> : null}
        </div>
        <div className="rounded-lg bg-card p-2">
          <dt className="muted leading-4">{fa ? "دلار محاسباتی" : "Implied dollar rate"}</dt>
          <dd className="mt-1 text-[11px] font-bold tabular-nums">{result ? formatToman(result.impliedDollar, locale) : "—"}</dd>
        </div>
      </dl>
      <p className="muted mt-2 text-[10px]">
        {pending ? (fa ? "در حال دریافت قیمت مرجع…" : "Loading reference prices…")
          : !result ? (fa ? "برای محاسبه، قیمت معتبر نماد، اونس طلا و دلار آزاد لازم است." : "Current symbol, gold ounce and USD prices are required.")
          : (fa ? "برآورد بر اساس وزن طلای خالص، اونس جهانی و نرخ دلار آزاد به تومان؛ بدون هزینه ضرب یا کارمزد." : "Estimate from fine-gold weight, global gold and free-market USD/Toman; excludes minting costs and fees.")}
      </p>
    </section>
  );
}
