import type { Locale } from "@/model/constants";
import type { MarketQuote } from "@/model/market";
import { formatPercent, formatToman } from "@/utils/format";

import { calculateDomesticGoldValuation } from "@/utils/gold-valuation";

export function calculateGoldBubble(prices: ReadonlyMap<string, MarketQuote>) {
  return calculateDomesticGoldValuation(prices.get("gold18"), prices.get("gold"), prices.get("usdt"));
}

export function GoldBubbleCard({
  prices,
  locale,
}: {
  prices: ReadonlyMap<string, MarketQuote>;
  locale: Locale;
}) {
  const fa = locale === "fa";
  const title = fa ? "حباب طلای ۱۸ عیار" : "18k gold premium";
  const result = calculateGoldBubble(prices);
  const tone = result && result.bubble !== 0
    ? result.bubble > 0 ? "text-danger" : "text-income"
    : "text-ink";

  return (
    <section aria-label={title} className="card mb-4 p-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <h2 className="text-sm font-bold">{title}</h2>
          <p className={`mt-2 text-base font-bold tabular-nums ${tone}`}>
            {result ? formatToman(result.bubble, locale) : "—"}
          </p>
        </div>
        <div>
          <h3 className="text-sm font-bold">{fa ? "قیمت بدون حباب" : "Price without premium"}</h3>
          <p className="mt-2 text-base font-bold tabular-nums">
            {result ? formatToman(result.fairPrice, locale) : "—"}
          </p>
        </div>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg bg-bg p-2.5">
          <dt className="muted">{fa ? "دلار محاسباتی" : "Implied dollar rate"}</dt>
          <dd className="mt-1 font-semibold tabular-nums">
            {result ? formatToman(result.impliedDollar, locale) : "—"}
          </dd>
        </div>
        <div className="rounded-lg bg-bg p-2.5">
          <dt className="muted">{fa ? "درصد حباب" : "Premium percentage"}</dt>
          <dd className={`mt-1 font-semibold tabular-nums ${tone}`}>
            {result ? formatPercent(result.bubblePercent, locale) : "—"}
          </dd>
        </div>
      </dl>
      <p className="muted mt-2 text-xs">
        {fa
          ? "برای هر گرم طلا، با نرخ تتر به تومان به‌عنوان معیار دلار"
          : "Per gram of gold, using the USDT/Toman rate as a USD proxy"}
      </p>
      {!result ? (
        <p className="muted mt-1 text-xs">
          {fa ? "برای محاسبه، قیمت معتبر طلا و تتر لازم است." : "Current gold and USDT quotes are required."}
        </p>
      ) : null}
    </section>
  );
}
