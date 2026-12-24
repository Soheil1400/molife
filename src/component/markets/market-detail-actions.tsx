"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Bell, Bookmark } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BackButton } from "@/component/back-button";
import type { MarketQuote, MarketCatalogItem } from "@/model/market";
import type { Locale } from "@/model/constants";
import type { AlertDirection } from "@/utils/notification-rules";
import { api } from "@/utils/client";
import { formatMarketPrice, toLatinDigits, formatGroupedDecimalInput } from "@/utils/format";
import { enablePush, pushError } from "@/utils/web-push-client";
import { quoteDigits, readOrder, persistOrder, MARKET_ORDER_KEY, MARKET_ORDER_EVENT } from "@/utils/market-watchlist";
import { DEFAULT_MARKET_IDS } from "@/utils/market-catalog";
import { useLockAppScroll } from "@/utils/use-lock-app-scroll";

const DEFAULT = JSON.stringify(DEFAULT_MARKET_IDS);
function snapshot() { try { return localStorage.getItem(MARKET_ORDER_KEY) ?? DEFAULT; } catch { return DEFAULT; } }
function subscribe(callback: () => void) {
  window.addEventListener(MARKET_ORDER_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => { window.removeEventListener(MARKET_ORDER_EVENT, callback); window.removeEventListener("storage", callback); };
}
type Alert = { target: number; direction: AlertDirection; triggeredAt: string | null };

function alertDirection(quote: MarketQuote, target: number, fallback: AlertDirection): AlertDirection {
  if (!quote.stale && quote.price > 0) return target >= quote.price ? "above" : "below";
  return fallback;
}

export function MarketDetailActions({ quote, locale, catalogItems, hideBookmark = false }: { quote: MarketQuote; locale: Locale; catalogItems: MarketCatalogItem[]; hideBookmark?: boolean }) {
  const fa = locale === "fa";
  const queryClient = useQueryClient();
  const rawOrder = useSyncExternalStore(subscribe, snapshot, () => DEFAULT);
  let saved = false;
  try { const order = JSON.parse(rawOrder); saved = Array.isArray(order) && order.includes(quote.id); } catch { /* malformed preference */ }
  const alertQuery = useQuery({ queryKey: ["price-alert", quote.id], refetchInterval: 30_000, queryFn: ({ signal }) =>
    api<{ alert: Alert | null }>(`/api/notifications/alerts?id=${encodeURIComponent(quote.id)}`, { signal }) });
  const alert = alertQuery.data?.alert;
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [target, setTarget] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  function toggle() {
    const order = readOrder(catalogItems.map((item) => item.id));
    persistOrder(order.includes(quote.id) ? order.filter((id) => id !== quote.id) : [...order, quote.id]);
  }
  function openAlert() {
    setTarget(alert ? formatGroupedDecimalInput(String(alert.target), locale) : "");
    setMessage("");
    setMounted(true);
    requestAnimationFrame(() => setVisible(true));
  }
  function closeAlert() {
    setVisible(false);
    window.setTimeout(() => setMounted(false), 280);
  }
  async function save() {
    const value = Number(toLatinDigits(target).replace(/٫/g, ".").replace(/[٬,\s]/g, ""));
    if (!Number.isFinite(value) || value <= 0 || value > 1e15) {
      setMessage(fa ? "قیمت معتبر وارد کنید." : "Enter a valid target price."); return;
    }
    setPending(true); setMessage("");
    try {
      await enablePush(locale);
      const direction = alertDirection(quote, value, alert?.direction ?? "above");
      const data = await api<{ alert: Alert }>("/api/notifications/alerts", { method: "POST", body: JSON.stringify({ marketId: quote.id, direction, target: value }) });
      queryClient.setQueryData(["price-alert", quote.id], data);
      closeAlert();
    } catch (error) { setMessage(pushError(error, locale)); }
    finally { setPending(false); }
  }
  async function remove() {
    setPending(true);
    try {
      await api(`/api/notifications/alerts?id=${encodeURIComponent(quote.id)}`, { method: "DELETE" });
      queryClient.setQueryData(["price-alert", quote.id], { alert: null });
      closeAlert();
    } catch (error) { setMessage(pushError(error, locale)); }
    finally { setPending(false); }
  }
  const active = Boolean(alert && !alert.triggeredAt);
  return <div className="flex shrink-0 gap-2">
      <button type="button" className={`card flex h-10 w-10 items-center justify-center ${active ? "text-income" : "muted"}`}
        aria-label={fa ? "یادآور قیمت" : "Price alert"} aria-haspopup="dialog" aria-expanded={mounted} aria-pressed={active} onClick={openAlert}><Bell size={19} fill={active ? "currentColor" : "none"} /></button>
      {!hideBookmark ? <button type="button" className={`card flex h-10 w-10 items-center justify-center ${saved ? "text-income" : "muted"}`}
        aria-label={fa ? "دیده‌بان" : "Watchlist"} aria-pressed={saved} onClick={toggle}><Bookmark size={19} fill={saved ? "currentColor" : "none"} /></button> : null}
    {mounted ? createPortal(
      <PriceAlertDrawer
        visible={visible}
        quote={quote}
        locale={locale}
        alert={alert ?? null}
        target={target}
        pending={pending}
        message={message}
        onTarget={setTarget}
        onClose={closeAlert}
        onSave={save}
        onRemove={remove}
      />,
      document.body,
    ) : null}
  </div>;
}

function PriceAlertDrawer({
  visible,
  quote,
  locale,
  alert,
  target,
  pending,
  message,
  onTarget,
  onClose,
  onSave,
  onRemove,
}: {
  visible: boolean;
  quote: MarketQuote;
  locale: Locale;
  alert: Alert | null;
  target: string;
  pending: boolean;
  message: string;
  onTarget: (value: string) => void;
  onClose: () => void;
  onSave: () => void;
  onRemove: () => void;
}) {
  const fa = locale === "fa";
  const editing = Boolean(alert);
  const tomanDigits = quoteDigits(quote);
  useLockAppScroll();
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-labelledby="price-alert-title">
      <button
        type="button"
        className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`}
        aria-label={fa ? "انصراف" : "Cancel"}
        onClick={onClose}
      />
      <div
        className={`relative max-h-[82dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[22px] border border-line bg-card px-4 pb-5 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <div className="mb-4 flex items-center gap-3">
          <BackButton onClick={onClose} />
          <div className="min-w-0">
            <p id="price-alert-title" className="text-lg font-bold">{fa ? "یادآور قیمت" : "Price alert"}</p>
            <p className="muted text-sm">{editing ? (fa ? "ویرایش یادآور" : "Edit alert") : (fa ? "قیمت هدف را وارد کنید" : "Enter a target price")}</p>
          </div>
        </div>
        <div className="mb-4 rounded-xl bg-bg px-4 py-3">
          <p className="muted text-xs">{fa ? "قیمت فعلی" : "Current price"}</p>
          <p className="mt-1 text-lg font-bold tabular-nums">
            {quote.stale && quote.price === 0 ? "—" : formatMarketPrice(quote.price, quote.unit, locale, tomanDigits)}
          </p>
        </div>
        <p className="muted mb-3 text-xs leading-6">
          {fa ? "وقتی قیمت این نماد به مقدار هدف برسد، نوتیفیکیشن برایتان ارسال می‌شود." : "You will get a notification when this symbol reaches your target price."}
        </p>
        <label className="mb-4 block text-xs font-semibold">{fa ? "قیمت هدف" : "Target price"} ({quote.unit === "toman" ? (fa ? "تومان" : "Toman") : quote.unit === "usd" ? "USD" : quote.unit === "percent" ? "%" : (fa ? "واحد" : "Points")})
          <input
            value={target}
            onChange={(event) => onTarget(formatGroupedDecimalInput(event.target.value, locale))}
            inputMode="decimal"
            dir="ltr"
            className="mt-2 w-full rounded-lg border border-line bg-bg p-3"
          />
        </label>
        <button type="button" disabled={pending} onClick={onSave} className="accent-btn w-full rounded-lg py-2 text-sm disabled:opacity-50">
          {pending ? (fa ? "در حال ذخیره…" : "Saving…") : editing ? (fa ? "ذخیره تغییرات" : "Save changes") : (fa ? "فعال کردن یادآور" : "Enable alert")}
        </button>
        {alert ? <button type="button" disabled={pending} onClick={onRemove} className="mt-2 w-full py-2 text-xs text-danger">{fa ? "حذف یادآور" : "Remove alert"}</button> : null}
        {message ? <p role="status" className="muted mt-3 text-xs">{message}</p> : null}
      </div>
    </div>
  );
}
