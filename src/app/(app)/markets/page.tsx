"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, GripVertical, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { AnimatedNumber } from "@/components/animated-number";
import { PlusIcon } from "@/components/plus-icon";
import { ProfileButton } from "@/components/profile-button";
import { useApp } from "@/components/providers";
import { PageHeaderSkeleton, QuoteSkeleton, Skeleton } from "@/components/skeleton";
import { api } from "@/lib/client";
import { formatMarketPrice, formatPercent } from "@/lib/format";
import {
  DEFAULT_BOND_IDS,
  DEFAULT_MARKET_IDS,
  LEGACY_DEFAULT_MARKET_IDS,
  MARKET_CATALOG,
  MARKET_CATEGORIES,
  isMarketId,
  marketLabel,
  type MarketCategoryId,
} from "@/lib/market-catalog";
import type { MarketQuote } from "@/lib/markets";

const ORDER_KEY = "mm_market_order";

function sameIds(left: string[], right: readonly string[]) {
  if (left.length !== right.length) return false;
  const set = new Set(left);
  return right.every((id) => set.has(id));
}

function readOrder() {
  try {
    const raw = localStorage.getItem(ORDER_KEY);
    if (raw == null) return [...DEFAULT_MARKET_IDS];
    const stored = JSON.parse(raw);
    if (Array.isArray(stored) && stored.every((item) => typeof item === "string")) {
      const ids = [...new Set(stored.filter(isMarketId))];
      if (sameIds(ids, LEGACY_DEFAULT_MARKET_IDS)) {
        const next = ids.filter((id) => !DEFAULT_BOND_IDS.includes(id as (typeof DEFAULT_BOND_IDS)[number]));
        persistOrder(next);
        return next;
      }
      return ids;
    }
  } catch {
    localStorage.removeItem(ORDER_KEY);
  }
  return [...DEFAULT_MARKET_IDS];
}

function persistOrder(ids: string[]) {
  localStorage.setItem(ORDER_KEY, JSON.stringify(ids));
}

function moveId(order: string[], fromId: string, toId: string) {
  const next = [...order];
  const from = next.indexOf(fromId);
  const to = next.indexOf(toId);
  if (from < 0 || to < 0 || from === to) return order;
  next.splice(from, 1);
  next.splice(to, 0, fromId);
  return next;
}

function QuoteRow({
  quote,
  locale,
  label,
  staleLabel,
  lowLabel,
  highLabel,
  reorderLabel,
  removeLabel,
  editing,
  dragging,
  dragOffset,
  onHandlePointerDown,
  onRemove,
  rowRef,
}: {
  quote: MarketQuote;
  locale: "fa" | "en";
  label: string;
  staleLabel: string;
  lowLabel: string;
  highLabel: string;
  reorderLabel: string;
  removeLabel: string;
  editing: boolean;
  dragging: boolean;
  dragOffset: number;
  onHandlePointerDown: (event: React.PointerEvent<HTMLButtonElement>) => void;
  onRemove: () => void;
  rowRef: (node: HTMLDivElement | null) => void;
}) {
  const tomanDigits =
    quote.unit === "toman" &&
    [quote.price, quote.low, quote.high].some(
      (value) => value != null && !Number.isInteger(value),
    )
      ? 1
      : 0;
  return (
    <div
      ref={rowRef}
      data-quote-id={quote.id}
      className={`card quote-card p-4 ${dragging ? "is-dragging ring-2 ring-accent" : ""}`}
      style={dragging ? { transform: `translateY(${dragOffset}px) scale(1.03)` } : undefined}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {editing ? (
            <button
              type="button"
              className="flex h-11 w-8 items-center justify-center text-danger"
              aria-label={removeLabel}
              onClick={onRemove}
            >
              <Trash2 size={18} />
            </button>
          ) : (
            <button
              type="button"
              className="drag-handle muted flex h-11 w-8 items-center justify-center"
              aria-label={reorderLabel}
              onPointerDown={onHandlePointerDown}
            >
              <GripVertical size={18} />
            </button>
          )}
          <img
            src={quote.logo}
            alt=""
            className="h-11 w-11 rounded-full bg-white object-cover"
          />
          <div>
            <p className="font-semibold">{label}</p>
            {quote.stale ? <p className="text-xs text-danger">{staleLabel}</p> : null}
          </div>
        </div>
        <div className="text-end">
          <p className="font-bold">
            <AnimatedNumber
              value={quote.price}
              format={(value) => formatMarketPrice(value, quote.unit, locale, tomanDigits)}
            />
          </p>
          {quote.changePercent != null ? (
            <p className={`text-xs ${quote.changePercent >= 0 ? "text-income" : "text-danger"}`}>
              {formatPercent(quote.changePercent, locale)}
            </p>
          ) : null}
        </div>
      </div>
      {quote.low != null || quote.high != null ? (
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <p className="rounded-lg bg-bg px-3 py-2">
            <span className="muted">{lowLabel}: </span>
            {quote.low != null ? formatMarketPrice(quote.low, quote.unit, locale, tomanDigits) : "—"}
          </p>
          <p className="rounded-lg bg-bg px-3 py-2 text-end">
            <span className="muted">{highLabel}: </span>
            {quote.high != null ? formatMarketPrice(quote.high, quote.unit, locale, tomanDigits) : "—"}
          </p>
        </div>
      ) : null}
    </div>
  );
}

export default function MarketsPage() {
  const { dict, locale } = useApp();
  const [quotes, setQuotes] = useState<MarketQuote[]>([]);
  const [order, setOrder] = useState<string[]>([...DEFAULT_MARKET_IDS]);
  const [updatedLabel, setUpdatedLabel] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [openCategory, setOpenCategory] = useState<MarketCategoryId | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const draggingRef = useRef<string | null>(null);
  const dragStartY = useRef(0);
  const quotesRef = useRef<MarketQuote[]>([]);
  const orderRef = useRef<string[]>([...DEFAULT_MARKET_IDS]);
  const rowNodes = useRef(new Map<string, HTMLDivElement>());
  const prevTops = useRef(new Map<string, number>());

  quotesRef.current = quotes;
  orderRef.current = order;

  function applyWatchlist(next: string[]) {
    orderRef.current = next;
    setOrder(next);
    persistOrder(next);
  }

  function reorderTo(fromId: string, toId: string) {
    const current = orderRef.current;
    const next = moveId(current, fromId, toId);
    if (next === current) return;
    applyWatchlist(next);
  }

  async function load(ids = orderRef.current, fresh = false) {
    if (ids.length === 0) {
      setQuotes([]);
      setUpdatedLabel("");
      setLoading(false);
      return;
    }
    const data = await api<{ quotes: MarketQuote[]; updatedAt: string }>(
      `/api/markets?ids=${encodeURIComponent(ids.join(","))}&t=${Date.now()}${fresh ? "&fresh=1" : ""}`,
    );
    setQuotes(data.quotes);
    setUpdatedLabel(
      new Date(data.updatedAt).toLocaleTimeString(locale === "fa" ? "fa-IR" : "en-US"),
    );
    setLoading(false);
  }

  function openAddDrawer() {
    setOpenCategory(null);
    setAdding(true);
    requestAnimationFrame(() => setDrawerVisible(true));
  }

  function closeAddDrawer() {
    setDrawerVisible(false);
    window.setTimeout(() => {
      setAdding(false);
      setOpenCategory(null);
    }, 280);
  }

  function addItem(id: string) {
    if (orderRef.current.includes(id)) return;
    const next = [...orderRef.current, id];
    applyWatchlist(next);
    load(next).catch(() => undefined);
  }

  function removeItem(id: string) {
    const next = orderRef.current.filter((item) => item !== id);
    applyWatchlist(next);
    setQuotes((current) => current.filter((quote) => quote.id !== id));
  }

  useEffect(() => {
    const stored = readOrder();
    applyWatchlist(stored);
    load(stored).catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      load().catch(() => undefined);
    }, 5000);
    return () => clearInterval(timer);
  }, [locale]);

  useEffect(() => {
    function onPointerMove(event: PointerEvent) {
      const fromId = draggingRef.current;
      if (!fromId) return;
      event.preventDefault();
      setDragOffset(event.clientY - dragStartY.current);
      const target = document.elementFromPoint(event.clientX, event.clientY);
      const row = target?.closest("[data-quote-id]");
      const toId = row?.getAttribute("data-quote-id");
      if (!toId || toId === fromId) return;
      reorderTo(fromId, toId);
      dragStartY.current = event.clientY;
      setDragOffset(0);
    }

    function onPointerUp() {
      draggingRef.current = null;
      setDraggingId(null);
      setDragOffset(0);
    }

    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
    };
  }, []);

  const ordered = useMemo(() => {
    const map = new Map(quotes.map((quote) => [quote.id, quote]));
    return order.map((id) => map.get(id) ?? null);
  }, [quotes, order]);

  useLayoutEffect(() => {
    const nextTops = new Map<string, number>();
    for (const [id, node] of rowNodes.current) {
      const top = node.getBoundingClientRect().top;
      const prev = prevTops.current.get(id);
      if (prev != null && draggingId !== id) {
        const delta = prev - top;
        if (Math.abs(delta) > 1) {
          node.style.transition = "none";
          node.style.transform = `translateY(${delta}px)`;
          requestAnimationFrame(() => {
            node.style.transition = "";
            node.style.transform = "";
          });
        }
      }
      nextTops.set(id, top);
    }
    prevTops.current = nextTops;
  }, [order, draggingId, ordered.length]);

  if (loading) {
    return (
      <main className="px-4 pt-6">
        <PageHeaderSkeleton />
        <Skeleton className="mb-4 h-3 w-36" />
        <QuoteSkeleton count={7} />
      </main>
    );
  }

  return (
    <main className="px-4 pt-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">{dict.livePrices}</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={`card flex h-11 w-11 items-center justify-center ${
              editing ? "bg-accent text-accent-ink" : ""
            }`}
            aria-label={editing ? dict.doneEdit : dict.editMarkets}
            onClick={() => setEditing((value) => !value)}
          >
            <Pencil size={18} />
          </button>
          <button
            type="button"
            className="card flex h-11 w-11 items-center justify-center"
            aria-label={dict.addMarket}
            onClick={openAddDrawer}
          >
            <PlusIcon size={18} />
          </button>
          <button
            type="button"
            className="card flex h-11 w-11 items-center justify-center"
            onClick={() => load(orderRef.current, true).catch(() => undefined)}
          >
            <RefreshCw size={18} />
          </button>
          <ProfileButton />
        </div>
      </div>
      {updatedLabel ? (
        <p className="muted mb-4 text-xs">
          {dict.lastUpdate}: {updatedLabel}
        </p>
      ) : null}
      {ordered.length === 0 ? (
        <div className="card p-6 text-center">
          <p className="muted">{dict.emptyWatchlist}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {order.map((id, index) => {
            const quote = ordered[index];
            if (!quote) {
              return (
                <div key={id} className="card quote-card p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-11 w-11 rounded-full" />
                      <p className="font-semibold">{marketLabel(id, locale)}</p>
                    </div>
                    <Skeleton className="h-5 w-20" />
                  </div>
                </div>
              );
            }
            return (
              <QuoteRow
                key={quote.id}
                quote={quote}
                locale={locale}
                label={marketLabel(quote.id, locale)}
                staleLabel={dict.stale}
                lowLabel={dict.lowPrice}
                highLabel={dict.highPrice}
                reorderLabel={dict.reorder}
                removeLabel={dict.removeMarket}
                editing={editing}
                dragging={draggingId === quote.id}
                dragOffset={draggingId === quote.id ? dragOffset : 0}
                rowRef={(node) => {
                  if (node) rowNodes.current.set(quote.id, node);
                  else rowNodes.current.delete(quote.id);
                }}
                onRemove={() => removeItem(quote.id)}
                onHandlePointerDown={(event) => {
                  event.preventDefault();
                  draggingRef.current = quote.id;
                  dragStartY.current = event.clientY;
                  setDraggingId(quote.id);
                  setDragOffset(0);
                  try {
                    event.currentTarget.setPointerCapture(event.pointerId);
                  } catch {
                    undefined;
                  }
                }}
              />
            );
          })}
        </div>
      )}

      {adding ? (
        <div className="fixed inset-0 z-40 flex items-end justify-center">
          <button
            type="button"
            className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${
              drawerVisible ? "opacity-100" : "opacity-0"
            }`}
            aria-label={dict.cancel}
            onClick={closeAddDrawer}
          />
          <div
            className={`relative max-h-[82dvh] w-full max-w-[430px] overflow-hidden rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
              drawerVisible ? "translate-y-0" : "translate-y-full"
            }`}
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
            <div className="mb-4">
              <p className="text-lg font-bold">{dict.addMarketItem}</p>
            </div>
            <div className="max-h-[64dvh] space-y-2 overflow-y-auto pb-4">
              {MARKET_CATEGORIES.map((category) => {
                const open = openCategory === category.id;
                const items = MARKET_CATALOG.filter((item) => item.category === category.id);
                return (
                  <div key={category.id} className="overflow-hidden rounded-[14px] border border-line">
                    <button
                      type="button"
                      className="flex w-full items-center justify-between px-4 py-3 text-start font-semibold"
                      onClick={() =>
                        setOpenCategory((current) => (current === category.id ? null : category.id))
                      }
                    >
                      <span>{locale === "fa" ? category.fa : category.en}</span>
                      <ChevronDown
                        size={18}
                        className={`muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                      />
                    </button>
                    <div
                      className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="space-y-1 px-2 pb-2">
                          {items.map((item) => {
                            const added = order.includes(item.id);
                            return (
                              <button
                                key={item.id}
                                type="button"
                                className="flex w-full items-center justify-between rounded-xl px-2 py-2 text-start"
                                onClick={() => addItem(item.id)}
                                disabled={added}
                              >
                                <span className="flex items-center gap-3">
                                  <img
                                    src={item.logo}
                                    alt=""
                                    className="h-9 w-9 rounded-full bg-white object-cover"
                                  />
                                  <span className="font-medium">
                                    {marketLabel(item.id, locale)}
                                  </span>
                                </span>
                                {added ? (
                                  <span className="muted flex items-center gap-1 text-xs">
                                    <Check size={14} />
                                    {dict.alreadyAdded}
                                  </span>
                                ) : (
                                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-ink">
                                    <PlusIcon size={16} />
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
