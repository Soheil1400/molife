"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { move } from "@dnd-kit/helpers";
import { DragDropProvider } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { Banknote, Bitcoin, Bookmark, CalendarDays, ChartNoAxesCombined, Coins, Layers, Pencil } from "lucide-react";
import Link from "next/link";
import { RefreshButton } from "@/component/action-icons";
import { MarketAddDrawer } from "@/component/markets/market-add-drawer";
import { MarketClosedBadge } from "@/component/markets/market-session-info";
import { MarketDetailDrawer } from "@/component/markets/market-detail-drawer";
import { QuoteRow } from "@/component/markets/quote-row";
import { PageHeader } from "@/component/page-header";
import { ProfileButton } from "@/component/profile-button";
import { useApp } from "@/component/providers";
import { PageHeaderSkeleton, QuoteSkeleton, Skeleton } from "@/component/skeleton";
import {
  DEFAULT_MARKET_IDS,
  catalogMap,
  marketKindBadge,
  marketLabelById,
} from "@/utils/market-catalog";
import { MARKET_ORDER_EVENT, orderQuotes, persistOrder, readOrder } from "@/utils/market-watchlist";
import {
  cachedClientQuotes,
  fetchMarkets,
  marketCatalogQuery,
  marketReturnsQuery,
  marketsQuery,
  queryKeys,
} from "@/utils/queries";
import { MARKET_PAGES } from "@/utils/market-pages";
import { usePageVisible } from "@/utils/use-page-visible";
import { usePullToRefresh } from "@/utils/use-pull-to-refresh";
import { useVisibleMarketIds } from "@/utils/use-visible-market-ids";
import type { MarketCategoryId, MarketReturns } from "@/model/market";

export function MarketsView() {
  const { dict, locale } = useApp();
  const queryClient = useQueryClient();
  const [order, setOrder] = useState<string[] | null>(null);
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [openCategory, setOpenCategory] = useState<MarketCategoryId | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const suppressOpenRef = useRef(false);
  const orderRef = useRef<string[]>([...DEFAULT_MARKET_IDS]);

  const catalogQueryResult = useQuery(marketCatalogQuery());
  const catalogItems = catalogQueryResult.data?.items ?? [];
  const categories = catalogQueryResult.data?.categories ?? [];
  const itemsById = useMemo(() => catalogMap(catalogItems), [catalogItems]);
  const pageVisible = usePageVisible();
  const displayedOrder = useMemo(() => (order ?? []).filter(id => Boolean(itemsById[id])), [order, itemsById]);
  const visibleIds = useVisibleMarketIds(displayedOrder);
  const marketsQueryResult = useQuery({
    ...marketsQuery(visibleIds),
    enabled: pageVisible && order != null && visibleIds.length > 0,
  });
  const detailQuoteQuery = useQuery({
    ...marketsQuery(detailId ? [detailId] : []),
    enabled: pageVisible && Boolean(detailId),
  });
  const returnsQueryResult = useQuery({
    ...marketReturnsQuery(detailId ?? ""),
    enabled: Boolean(detailId),
  });
  const quotes = useMemo(() => {
    const merged = new Map(cachedClientQuotes(order ?? []).map((quote) => [quote.id, quote]));
    for (const quote of marketsQueryResult.data?.quotes ?? []) merged.set(quote.id, quote);
    return (order ?? [])
      .map((id) => merged.get(id))
      .filter((quote): quote is NonNullable<typeof quote> => Boolean(quote))
      .map((quote) => (marketsQueryResult.isError ? { ...quote, stale: true } : quote));
  }, [marketsQueryResult.data, marketsQueryResult.isError, order]);
  const updatedLabel = marketsQueryResult.data?.updatedAt
    ? new Date(marketsQueryResult.data.updatedAt).toLocaleTimeString(
        locale === "fa" ? "fa-IR" : "en-US",
      )
    : "";
  const loading = catalogQueryResult.isPending || order == null;
  const returnsState: MarketReturns | "loading" | undefined = !detailId
    ? undefined
    : returnsQueryResult.isPending
      ? "loading"
      : (returnsQueryResult.data ?? {
          id: detailId,
          month: null,
          quarter: null,
          half: null,
          year: null,
        });

  function applyWatchlist(next: string[]) {
    orderRef.current = next;
    setOrder(next);
    persistOrder(next);
  }

  const refreshFresh = useCallback(async () => {
    const ids = visibleIds.length > 0 ? visibleIds : displayedOrder;
    if (ids.length === 0) return;
    const data = await fetchMarkets(ids, true);
    queryClient.setQueryData(queryKeys.markets(ids), data);
  }, [queryClient, visibleIds, displayedOrder]);
  usePullToRefresh(refreshFresh, pageVisible);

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
  }

  function removeItem(id: string) {
    const next = orderRef.current.filter((item) => item !== id);
    applyWatchlist(next);
  }

  function openDetail(id: string) {
    setDetailId(id);
    requestAnimationFrame(() => setDetailVisible(true));
  }

  function closeDetail() {
    setDetailVisible(false);
    window.setTimeout(() => setDetailId(null), 280);
  }

  useEffect(() => {
    const items = catalogQueryResult.data?.items;
    if (!items) return;
    let active = true;
    queueMicrotask(() => {
      if (active) {
        const next = readOrder();
        orderRef.current = next;
        setOrder(next);
      }
    });
    return () => {
      active = false;
    };
  }, [catalogQueryResult.data]);

  useEffect(() => {
    function syncOrder() {
      const next = readOrder();
      orderRef.current = next;
      setOrder(next);
    }
    window.addEventListener(MARKET_ORDER_EVENT, syncOrder);
    window.addEventListener("storage", syncOrder);
    return () => { window.removeEventListener(MARKET_ORDER_EVENT, syncOrder); window.removeEventListener("storage", syncOrder); };
  }, [catalogQueryResult.data]);

  const hidden = new Set(catalogQueryResult.data?.inactiveCategories?.map(category => category.id));
  const links: { page: keyof typeof MARKET_PAGES | "calendar"; icon: typeof Coins; groups: MarketCategoryId[] }[] = [
    { page: "gold", icon: Coins, groups: ["onlineGold", "domestic", "goldFunds", "onlineSilver", "iranSilver", "commodities"] },
    { page: "crypto", icon: Bitcoin, groups: ["crypto"] },
    { page: "stocks", icon: ChartNoAxesCombined, groups: ["stocks"] },
    { page: "iran", icon: Layers, groups: ["iranStocks", "goldFunds", "iranSilver", "iranLeveraged", "iranFixedIncome"] },
    { page: "calendar", icon: CalendarDays, groups: [] },
    { page: "currency", icon: Banknote, groups: ["currency"] },
  ];
  const enabledLinks = links.filter(link => link.groups.length === 0 || link.groups.some(id => !hidden.has(id)));
  if (catalogQueryResult.data?.categoryOrderCustomized) {
    const ranks = new Map(categories.map((category, index) => [category.id, index]));
    const rank = (link: typeof links[number]) => Math.min(...link.groups.map(id => ranks.get(id) ?? 999), 999);
    enabledLinks.sort((a, b) => rank(a) - rank(b));
  }
  const marketLinks = (
    <nav aria-label={locale === "fa" ? "دسته‌های بازار" : "Market categories"} className="mb-4 grid grid-cols-2 gap-3">
      {enabledLinks.map(({ page, icon: Icon }) => (
        <Link key={page} href={`/markets/${page}`} className="card flex min-h-11 items-center justify-center gap-2 px-3 py-2 text-sm font-semibold">
          <Icon size={18} aria-hidden="true" />
          {page === "calendar" ? (locale === "fa" ? "شاخص‌های اقتصادی" : "Economic indicators") : MARKET_PAGES[page][locale]}
        </Link>
      ))}
    </nav>
  );

  const watchlist = displayedOrder;
  const ordered = useMemo(() => orderQuotes(watchlist, quotes), [quotes, watchlist]);

  if (catalogQueryResult.isError) {
    return (
      <main className="px-4 pb-6">
        <PageHeader className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">{dict.livePrices}</h1>
          <ProfileButton />
        </PageHeader>
        {marketLinks}
        <div className="card p-6 text-center">
          <p className="muted">{dict.error}</p>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="px-4 pb-6">
        <PageHeaderSkeleton />
        {marketLinks}
        <Skeleton className="mb-4 h-3 w-36" />
        <QuoteSkeleton count={7} />
      </main>
    );
  }

  return (
    <main className="px-4 pb-6">
      <PageHeader className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{dict.livePrices}</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="card accent-toggle flex h-11 w-11 items-center justify-center transition-colors"
            aria-pressed={editing}
            aria-label={editing ? dict.doneEdit : dict.editMarkets}
            onClick={() => setEditing((value) => !value)}
          >
            <Pencil size={18} />
          </button>
          <button
            type="button"
            className="card flex h-11 w-11 items-center justify-center"
            aria-label={locale === "fa" ? "مدیریت دیده‌بان" : "Manage watchlist"}
            onClick={openAddDrawer}
          >
            <Bookmark size={18} />
          </button>
          <RefreshButton
            aria-label={dict.lastUpdate}
            onClick={() => refreshFresh().catch(() => undefined)}
          />
          <ProfileButton />
        </div>
      </PageHeader>
      {marketLinks}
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
        <DragDropProvider
          onDragStart={() => {
            suppressOpenRef.current = true;
          }}
          onDragEnd={(event) => {
            window.setTimeout(() => {
              suppressOpenRef.current = false;
            }, 0);
            if (event.canceled) return;
            const { source } = event.operation;
            if (!isSortable(source) || source.initialIndex === source.index) return;
            const nextVisible = move(displayedOrder, event);
            const visible = new Set(displayedOrder);
            let index = 0;
            applyWatchlist(orderRef.current.map(id => visible.has(id) ? nextVisible[index++] : id));
          }}
        >
          <div className="space-y-3">
            {watchlist.map((id, index) => {
              const quote = ordered[index] ?? undefined;
              const loadingQuote = !quote && !marketsQueryResult.isError && (
                !visibleIds.includes(id) ||
                marketsQueryResult.isPending ||
                marketsQueryResult.isFetching
              );
              return (
                <QuoteRow
                  key={id}
                  quote={quote}
                  marketId={id}
                  logo={itemsById[id]?.logo}
                  loading={loadingQuote}
                  index={index}
                  locale={locale}
                  label={marketLabelById(itemsById, id, locale)}
                  marketCategory={itemsById[id]?.category}
                  kindBadge={marketKindBadge(itemsById[id], locale)}
                  staleLabel={dict.stale}
                  lowLabel={dict.lowPrice}
                  highLabel={dict.highPrice}
                  reorderLabel={dict.reorder}
                  removeLabel={dict.removeMarket}
                  editing={editing}
                  suppressOpenRef={suppressOpenRef}
                  onOpen={() => openDetail(id)}
                  onRemove={() => removeItem(id)}
                />
              );
            })}
          </div>
        </DragDropProvider>
      )}

      {detailId ? (
        <MarketDetailDrawer
          visible={detailVisible}
          quote={detailQuoteQuery.data?.quotes.find((item) => item.id === detailId) ?? (quotes ?? []).find((item) => item.id === detailId)}
          locale={locale}
          dict={dict}
          returnsState={returnsState}
          catalogItems={catalogItems}
          categories={categories}
          onClose={closeDetail}
        />
      ) : null}

      {adding ? (
        <MarketAddDrawer
          visible={drawerVisible}
          locale={locale}
          dict={dict}
          watchlist={watchlist}
          openCategory={openCategory}
          onClose={closeAddDrawer}
          onToggleCategory={(id) =>
            setOpenCategory((current) => (current === id ? null : id))
          }
          catalogItems={catalogItems}
          categories={categories}
          onAdd={(id) => orderRef.current.includes(id) ? removeItem(id) : addItem(id)}
        />
      ) : null}
    </main>
  );
}
