import type { Locale } from "@/model/constants";
import type { MarketCategoryId, MarketQuote } from "@/model/market";
import { formatGrouped, formatMarketPrice, formatToman } from "@/utils/format";

export function IranTradingDetails({ quote, locale, category }: {
  quote: MarketQuote;
  locale: Locale;
  category?: MarketCategoryId;
}) {
  if (category !== "iranStocks" && category !== "goldFunds" && category !== "iranLeveraged") return null;
  const fa = locale === "fa";
  const data = quote.iranTrading;
  const price = (value: number | null | undefined) => value == null
    ? "—"
    : formatMarketPrice(value, "toman", locale, Number.isInteger(value) ? 0 : 1);
  const title = fa ? "اطلاعات معاملات" : "Trading information";
  const volume = data?.volume == null
    ? "—"
    : `${formatGrouped(data.volume, locale)} ${category === "iranStocks" ? (fa ? "سهم" : "shares") : (fa ? "واحد" : "units")}`;
  const values = [
    { label: fa ? "آخرین قیمت" : "Last price", value: price(data?.lastPrice) },
    { label: fa ? "قیمت پایانی" : "Closing price", value: price(data?.closingPrice) },
    { label: fa ? "حجم معاملات" : "Trading volume", value: volume },
    { label: fa ? "ارزش معاملات" : "Trading value", value: data?.value == null ? "—" : formatToman(data.value, locale) },
  ];
  if (category === "iranStocks" && data?.pe != null && Number.isFinite(data.pe)) {
    values.push({ label: "P/E", value: formatGrouped(data.pe, locale, 2) });
  }

  return (
    <section aria-label={title} className="mb-4 rounded-xl bg-bg p-3">
      <h3 className="mb-2 text-xs font-bold">{title}</h3>
      <dl className="grid grid-cols-2 gap-2">
        {values.map(({ label, value }) => (
          <div key={label} className="min-w-0 rounded-lg bg-card p-2">
            <dt className="muted text-[11px] leading-4">{label}</dt>
            <dd className="mt-1 break-words text-xs font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {quote.stale && data ? <p className="muted mt-2 text-[10px]">{fa ? "اطلاعات آخرین دریافت موفق" : "Last available trading data"}</p> : null}
    </section>
  );
}
