"use client";
import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { MarketCategoryId, MarketQuote } from "@/model/market";
import type { Locale } from "@/model/constants";
import { marketSession, formatMarketOpening, type PremarketQuote } from "@/utils/market-session";
import { formatMarketPrice, formatPercent } from "@/utils/format";
import { api } from "@/utils/client";

export function MarketClosedBadge({ id, category, locale }: { id: string; category?: MarketCategoryId; locale: Locale }) {
  const session = marketSession(id, category);
  if (!session || session.open) return null;
  return <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-bg px-1.5 py-0.5 text-[10px] text-muted">
    <Lock size={11} aria-hidden="true" />{locale === "fa" ? "بسته" : "Closed"}
  </span>;
}

export function MarketSessionInfo({ quote, category, locale }: { quote: MarketQuote; category?: MarketCategoryId; locale: Locale }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(timer);
  }, []);
  const session = marketSession(quote.id, category, now);
  const stock = category === "stocks" && quote.unit === "usd";
  const pre = useQuery({ queryKey: ["premarket", quote.id], queryFn: ({ signal }) =>
    api<{ quote: PremarketQuote | null }>(`/api/markets/premarket?id=${encodeURIComponent(quote.id)}`, { signal }),
    enabled: stock, staleTime: 30_000, refetchInterval: 60_000 });
  if (!session) return null;
  const fa = locale === "fa";
  const time = session.open ? session.sessionStart : session.nextOpen;
  const iran = category === "iranStocks" || category === "iranLeveraged" || category === "goldFunds";
  const hours = (value: number) => new Intl.DateTimeFormat(fa ? "fa-IR" : "en-GB", { timeZone: "Asia/Tehran", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(value);
  const status = session.open ? (fa ? "بازار باز است" : "Market open") : (fa ? "بازار بسته است" : "Market closed");
  const opening = session.open ? (fa ? "گشایش بازار" : "Opening time") : (fa ? "گشایش بعدی" : "Next opening");
  const data = pre.data?.quote;
  return <section className="mb-4 space-y-3 rounded-xl bg-bg p-3" aria-label={status}>
    <div className="flex items-center justify-between gap-2 text-xs">
      <span className={session.open ? "font-bold text-income" : "muted inline-flex items-center gap-1"}>{!session.open ? <Lock size={13} /> : null}{status}</span>
      <span className="text-[11px] font-semibold">{time ? `${opening}: ${formatMarketOpening(time, locale, now, iran)}` : "—"}</span>
    </div>
    {iran && session.sessionStart != null && session.sessionEnd != null ? <div className="flex items-center justify-between gap-2 rounded-lg bg-card p-2 text-xs">
      <span className="muted">{fa ? "ساعات معاملات پیوسته" : "Continuous trading hours"}</span>
      <span dir="ltr" className="font-bold tabular-nums">{hours(session.sessionStart)} – {hours(session.sessionEnd)}</span>
    </div> : null}
    <p className="muted text-[10px]">{fa ? "به وقت تهران" : "Tehran time"}{session.estimated ? (fa ? " · ساعات تقریبی؛ تعطیلات خاص ممکن است متفاوت باشد" : " · Indicative hours; special holidays may differ") : ""}</p>
    {stock ? <div className="border-t border-line pt-2">
      <p className="muted mb-1 text-[11px]">{fa ? "قیمت پیش‌گشایش امروز" : "Today's pre-market price"}</p>
      {pre.isPending ? <p className="muted text-xs">{fa ? "در حال دریافت…" : "Loading…"}</p> : data && !pre.isError ? <div className="flex justify-between gap-2 text-sm font-bold">
        <span>{formatMarketPrice(data.price, quote.unit, locale)}</span>
        <span className={data.changePercent == null ? "muted" : data.changePercent >= 0 ? "text-income" : "text-danger"}>{data.changePercent == null ? "—" : formatPercent(data.changePercent, locale)}</span>
      </div> : <p className="muted text-xs">{fa ? "داده‌ای در دسترس نیست" : "Unavailable"}</p>}
    </div> : null}
  </section>;
}
