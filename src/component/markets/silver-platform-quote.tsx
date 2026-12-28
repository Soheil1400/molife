import { LockKeyhole } from "lucide-react";
import type { Locale } from "@/model/constants";
import type { MarketQuote } from "@/model/market";
import { formatMarketPrice } from "@/utils/format";

export function SilverStatusBadge({ quote, locale }: { quote: MarketQuote; locale: Locale }) {
  const data = quote.silverPlatform;
  const fa = locale === "fa";
  const label = data?.boardOnly ? (fa ? "قیمت تابلویی" : "Board price")
    : data?.tradeActive === false ? (fa ? "معامله غیرفعال" : "Trading inactive")
    : data?.noSource ? (fa ? "بدون منبع قیمت" : "No price feed") : null;
  if (!label) return null;
  return <span className="inline-flex items-center gap-1 rounded-full bg-bg px-1.5 py-0.5 text-[10px] font-medium text-danger">
    <LockKeyhole size={11} aria-hidden="true" />{label}
  </span>;
}

export function SilverPlatformQuoteDetails({ quote, locale }: { quote: MarketQuote; locale: Locale }) {
  const fa = locale === "fa";
  const data = quote.silverPlatform;
  const price = (value: number | null | undefined) => value == null ? "—" : formatMarketPrice(value, "toman", locale, 0);
  const rows = [
    [fa ? "نرخ خرید هر گرم" : "Buy rate per gram", price(data?.buyPrice)],
    [fa ? "نرخ فروش هر گرم" : "Sell rate per gram", price(data?.sellPrice)],
    [fa ? "خرید با کارمزد" : "Buy incl. fees", price(data?.buyCost)],
    [fa ? "فروش پس از کارمزد" : "Sell after fees", price(data?.sellNet)],
  ];
  return <section className="mb-4 space-y-3 rounded-xl bg-bg p-3">
    <div className="flex items-center justify-between gap-2">
      <h3 className="text-sm font-bold">{fa ? "قیمت نقره به ازای هر گرم" : "Silver price per gram"}</h3>
      <SilverStatusBadge quote={quote} locale={locale} />
    </div>
    <dl className="grid grid-cols-2 gap-2">
      {rows.map(([label, value]) => <div key={label} className="rounded-lg bg-card p-2 text-xs">
        <dt className="muted">{label}</dt>
        <dd className="mt-1 font-semibold tabular-nums">{value}</dd>
      </div>)}
    </dl>
    {data?.purity && <p className="text-xs">{fa ? "خلوص: " : "Purity: "}{data.purity}</p>}
    <p className="muted text-[11px] leading-5">{fa ? "منبع قیمت: زر اسکوپ. نرخ اصلی، قیمت خرید هر گرم پیش از کارمزد است؛ مبلغ نهایی ممکن است متفاوت باشد." : "Price source: Zarscope. The main rate is the buy price per gram before fees; final amounts can differ."}</p>
  </section>;
}
