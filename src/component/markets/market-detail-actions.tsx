"use client";
import { useState, useSyncExternalStore } from "react";
import { Bell, Bookmark } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { MarketQuote, MarketCatalogItem } from "@/model/market";
import type { Locale } from "@/model/constants";
import type { AlertDirection } from "@/utils/notification-rules";
import { api } from "@/utils/client";
import { toLatinDigits, toLocaleDigits } from "@/utils/format";
import { enablePush, pushError } from "@/utils/web-push-client";
import { readOrder, persistOrder, MARKET_ORDER_KEY, MARKET_ORDER_EVENT } from "@/utils/market-watchlist";
import { DEFAULT_MARKET_IDS } from "@/utils/market-catalog";

const DEFAULT = JSON.stringify(DEFAULT_MARKET_IDS);
function snapshot() { try { return localStorage.getItem(MARKET_ORDER_KEY) ?? DEFAULT; } catch { return DEFAULT; } }
function subscribe(callback: () => void) {
  window.addEventListener(MARKET_ORDER_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => { window.removeEventListener(MARKET_ORDER_EVENT, callback); window.removeEventListener("storage", callback); };
}
type Alert = { target: number; direction: AlertDirection; triggeredAt: string | null };

export function MarketDetailActions({ quote, locale, catalogItems }: { quote: MarketQuote; locale: Locale; catalogItems: MarketCatalogItem[] }) {
  const fa = locale === "fa";
  const queryClient = useQueryClient();
  const rawOrder = useSyncExternalStore(subscribe, snapshot, () => DEFAULT);
  let saved = false;
  try { const order = JSON.parse(rawOrder); saved = Array.isArray(order) && order.includes(quote.id); } catch { /* malformed preference */ }
  const alertQuery = useQuery({ queryKey: ["price-alert", quote.id], refetchInterval: 30_000, queryFn: ({ signal }) =>
    api<{ alert: Alert | null }>(`/api/notifications/alerts?id=${encodeURIComponent(quote.id)}`, { signal }) });
  const alert = alertQuery.data?.alert;
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState("");
  const [direction, setDirection] = useState<AlertDirection>("above");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  function toggle() {
    const order = readOrder(catalogItems.map((item) => item.id));
    persistOrder(order.includes(quote.id) ? order.filter((id) => id !== quote.id) : [...order, quote.id]);
  }
  function show() {
    if (!open) {
      setTarget(alert ? toLocaleDigits(String(alert.target), locale) : "");
      setDirection(alert?.direction ?? "above");
      setMessage("");
    }
    setOpen(!open);
  }
  async function save() {
    const value = Number(toLatinDigits(target).replace(/٫/g, ".").replace(/[٬,\s]/g, ""));
    if (!Number.isFinite(value) || value <= 0 || value > 1e15) {
      setMessage(fa ? "قیمت معتبر وارد کنید." : "Enter a valid target price."); return;
    }
    setPending(true); setMessage("");
    try {
      await enablePush(locale);
      const data = await api<{ alert: Alert }>("/api/notifications/alerts", { method: "POST", body: JSON.stringify({ marketId: quote.id, direction, target: value }) });
      queryClient.setQueryData(["price-alert", quote.id], data);
      setMessage(fa ? "یادآور فعال شد." : "Price alert enabled.");
      setOpen(false);
    } catch (error) { setMessage(pushError(error, locale)); }
    finally { setPending(false); }
  }
  async function remove() {
    setPending(true);
    try {
      await api(`/api/notifications/alerts?id=${encodeURIComponent(quote.id)}`, { method: "DELETE" });
      queryClient.setQueryData(["price-alert", quote.id], { alert: null });
      setOpen(false); setMessage(fa ? "یادآور حذف شد." : "Price alert removed.");
    } catch (error) { setMessage(pushError(error, locale)); }
    finally { setPending(false); }
  }
  const active = Boolean(alert && !alert.triggeredAt);
  return <div className="mb-3">
    <div className="flex justify-end gap-2">
      <button type="button" className={`card flex h-10 w-10 items-center justify-center ${active ? "text-income" : "muted"}`}
        aria-label={fa ? "یادآور قیمت" : "Price alert"} aria-expanded={open} aria-pressed={active} onClick={show}><Bell size={19} fill={active ? "currentColor" : "none"} /></button>
      <button type="button" className={`card flex h-10 w-10 items-center justify-center ${saved ? "text-income" : "muted"}`}
        aria-label={fa ? "دیده‌بان" : "Watchlist"} aria-pressed={saved} onClick={toggle}><Bookmark size={19} fill={saved ? "currentColor" : "none"} /></button>
    </div>
    {open ? <section className="mt-3 space-y-3 rounded-xl border border-line bg-bg p-3" aria-label={fa ? "تنظیم یادآور قیمت" : "Set price alert"}>
      <label className="block text-xs font-semibold">{fa ? "قیمت هدف" : "Target price"} ({quote.unit === "toman" ? (fa ? "تومان" : "Toman") : quote.unit === "usd" ? "USD" : quote.unit === "percent" ? "%" : (fa ? "واحد" : "Points")})
        <input value={target} onChange={(e) => {
          const next = e.target.value;
          setTarget(next);
          const value = Number(toLatinDigits(next).replace(/٫/g, ".").replace(/[٬,\s]/g, ""));
          if (value > 0 && !quote.stale && quote.price > 0) setDirection(value >= quote.price ? "above" : "below");
        }} inputMode="decimal" className="mt-2 w-full rounded-lg border border-line bg-card p-3" />
      </label>
      <div className="grid grid-cols-2 gap-2 text-xs">
        {(["above", "below"] as const).map((value) => <button key={value} type="button" onClick={() => setDirection(value)} aria-pressed={direction === value}
          className={`rounded-lg p-2 ${direction === value ? "accent-btn" : "card"}`}>{value === "above" ? (fa ? "بالاتر یا مساوی" : "At or above") : (fa ? "پایین‌تر یا مساوی" : "At or below")}</button>)}
      </div>
      <button type="button" disabled={pending} onClick={save} className="accent-btn w-full rounded-lg py-2 text-sm disabled:opacity-50">{pending ? (fa ? "در حال ذخیره…" : "Saving…") : (fa ? "فعال کردن یادآور" : "Enable alert")}</button>
      {alert ? <button type="button" disabled={pending} onClick={remove} className="w-full py-1 text-xs text-danger">{fa ? "حذف یادآور" : "Remove alert"}</button> : null}
    </section> : null}
    {message ? <p role="status" className="muted mt-2 text-xs">{message}</p> : null}
  </div>;
}
