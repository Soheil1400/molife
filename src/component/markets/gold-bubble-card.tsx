import type { Locale } from "@/model/constants";
import type { PreciousMetal } from "@/utils/market-pages";
import type { MarketQuote } from "@/model/market";
import { formatPercent, formatToman } from "@/utils/format";

import { calculateDomesticGoldValuation, calculateDomesticSilverValuation } from "@/utils/gold-valuation";

export function GoldPremiumValue({ result, locale, compact = false }: {
  result: ReturnType<typeof calculateDomesticGoldValuation>;
  locale: Locale;
  compact?: boolean;
}) {
  const tone = result && result.bubble > 0 ? "text-danger" : result && result.bubble < 0 ? "text-income" : "text-ink";
  const badgeTone = result && result.bubble > 0 ? "bg-danger/10 text-danger"
    : result && result.bubble < 0 ? "bg-income/10 text-income" : "bg-line text-ink";
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums">
      <span className={`font-bold ${compact ? "text-[11px]" : "text-sm"} ${tone}`}>
        {result ? formatToman(result.bubble, locale) : "—"}
      </span>
      {result ? <span
        aria-label={`${locale === "fa" ? "درصد حباب" : "Premium percentage"} ${formatPercent(result.bubblePercent, locale)}`}
        className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-4 ${badgeTone}`}
        dir="ltr"
      >{formatPercent(result.bubblePercent, locale)}</span> : null}
    </span>
  );
}

export function calculateGoldBubble(prices: ReadonlyMap<string, MarketQuote>) {
  return calculateDomesticGoldValuation(prices.get("gold18"), prices.get("gold"), prices.get("fx_usd"));
}

export function GoldBubbleCard({
  prices,
  locale,
  metal = "gold",
}: {
  prices: ReadonlyMap<string, MarketQuote>;
  locale: Locale;
  metal?: PreciousMetal;
}) {
  const fa = locale === "fa";
  const silver = metal === "silver";
  const title = silver ? (fa ? "حباب نقره ۹۹۹" : "999 silver premium") : (fa ? "حباب طلای ۱۸ عیار" : "18k gold premium");
  const result = silver
    ? calculateDomesticSilverValuation(prices.get("silver999"), prices.get("silver"), prices.get("fx_usd"))
    : calculateGoldBubble(prices);

  return (
    <section aria-label={title} className="card mb-4 p-4">
      <div className="flex flex-wrap gap-3">
        <div className="flex-[1_1_auto]">
          <h2 className="text-sm font-bold">{title}</h2>
          <p className="mt-2"><GoldPremiumValue result={result} locale={locale} /></p>
        </div>
        <div className="flex-[1_1_auto]">
          <h3 className="text-sm font-bold">{fa ? "قیمت بدون حباب" : "Price without premium"}</h3>
          <p className="mt-2 text-base font-bold tabular-nums">
            {result ? formatToman(result.fairPrice, locale) : "—"}
          </p>
        </div>
      </div>
      <dl className="mt-3 text-xs">
        <div className="rounded-lg bg-bg p-2.5">
          <dt className="muted">{fa ? "دلار محاسباتی" : "Implied dollar rate"}</dt>
          <dd className="mt-1 font-semibold tabular-nums">
            {result ? formatToman(result.impliedDollar, locale) : "—"}
          </dd>
        </div>
      </dl>
      <p className="muted mt-2 text-xs">
        {fa
          ? (silver ? "برای هر گرم نقره ۹۹۹ بازار داخلی (TGJU)، با اونس جهانی نقره و دلار آزاد" : "برای هر گرم طلا، با نرخ دلار آزاد به تومان")
          : (silver ? "Per gram of domestic 999 silver (TGJU), using global silver and free-market USD/Toman" : "Per gram of gold, using the free-market USD/Toman rate")}
      </p>
      {!result ? (
        <p className="muted mt-1 text-xs">
          {fa ? (silver ? "برای محاسبه، قیمت معتبر نقره داخلی، اونس نقره و دلار آزاد لازم است." : "برای محاسبه، قیمت معتبر طلا و دلار آزاد لازم است.") : (silver ? "Current domestic silver, global silver and USD quotes are required." : "Current gold and USD quotes are required.")}
        </p>
      ) : null}
    </section>
  );
}
