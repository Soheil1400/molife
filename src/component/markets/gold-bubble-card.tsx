import type { Locale } from "@/model/constants";
import type { MarketQuote, MarketUnit } from "@/model/market";
import { formatPercent, formatToman } from "@/utils/format";

const GRAMS_PER_TROY_OUNCE = 31.1034768;
const GOLD_18K_PURITY = 18 / 24;

function usablePrice(quote: MarketQuote | undefined, unit: MarketUnit) {
  if (!quote || quote.stale || quote.unit !== unit ||
      !Number.isFinite(quote.price) || quote.price <= 0) return null;
  return quote.price;
}

export function calculateGoldBubble(prices: ReadonlyMap<string, MarketQuote>) {
  const localGold = usablePrice(prices.get("gold18"), "toman");
  const globalGold = usablePrice(prices.get("gold"), "usd");
  const tether = usablePrice(prices.get("usdt"), "toman");
  if (localGold == null || globalGold == null || tether == null) return null;

  // The global quote is USD per troy ounce of fine gold.
  const dollarsPerGram18 = globalGold * GOLD_18K_PURITY / GRAMS_PER_TROY_OUNCE;
  const fairPrice = dollarsPerGram18 * tether;
  const impliedDollar = localGold / dollarsPerGram18;
  const bubble = localGold - fairPrice;
  const bubblePercent = bubble / fairPrice * 100;
  if (![impliedDollar, bubble, bubblePercent].every(Number.isFinite)) return null;
  return { impliedDollar, bubble, bubblePercent, fairPrice };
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
        <div className="border-s border-line ps-3">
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
