import type { Locale } from "@/model/constants";
import type { MarketCategoryId, MarketQuote } from "@/model/market";
import { formatGrouped, formatMarketPrice, formatToman } from "@/utils/format";

export function IranTradingDetails({ quote, locale, category }: {
  quote: MarketQuote;
  locale: Locale;
  category?: MarketCategoryId;
}) {
  if (category !== "iranStocks" && category !== "goldFunds" && category !== "iranLeveraged" && category !== "iranSilver" && category !== "iranFixedIncome") return null;
  const fa = locale === "fa";
  const data = quote.iranTrading;
  const digits = category === "iranFixedIncome" ? 2 : undefined;
  const price = (value: number | null | undefined) => value == null
    ? "—"
    : formatMarketPrice(value, "toman", locale, digits ?? (Number.isInteger(value) ? 0 : 1));
  const title = fa ? "اطلاعات معاملات" : "Trading information";
  const volume = data?.volume == null
    ? "—"
    : `${formatGrouped(data.volume, locale)} ${category === "iranStocks" ? (fa ? "سهم" : "shares") : (fa ? "واحد" : "units")}`;
  const values = [
    { label: fa ? "آخرین قیمت" : "Last price", value: price(data?.lastPrice), compact: false },
    { label: fa ? "قیمت پایانی" : "Closing price", value: price(data?.closingPrice), compact: false },
    { label: fa ? "حجم معاملات" : "Trading volume", value: volume, compact: true },
    { label: fa ? "ارزش معاملات" : "Trading value", value: data?.value == null ? "—" : formatToman(data.value, locale), compact: true },
  ];
  if (category === "iranStocks" && data?.pe != null && Number.isFinite(data.pe)) {
    values.push({ label: "P/E", value: formatGrouped(data.pe, locale, 2), compact: false });
  }

  return (
    <section aria-label={title} className="mb-4 rounded-xl bg-bg p-3">
      <h3 className="mb-2 text-xs font-bold">{title}</h3>
      <dl className="grid grid-cols-2 gap-2">
        {values.map(({ label, value, compact }) => (
          <div key={label} className="min-w-0 rounded-lg bg-card p-2">
            <dt className="muted text-[11px] leading-4">{label}</dt>
            <dd className={`mt-1 break-words font-bold tabular-nums ${compact ? "text-[10px] leading-4" : "text-xs"}`}>{value}</dd>
          </div>
        ))}
      </dl>
      {quote.stale && data ? <p className="muted mt-2 text-[10px]">{fa ? "اطلاعات آخرین دریافت موفق" : "Last available trading data"}</p> : null}
    </section>
  );
}
