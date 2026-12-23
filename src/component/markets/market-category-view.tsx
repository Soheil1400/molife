"use client";

import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { RefreshButton } from "@/component/action-icons";
import { GoldBubbleCard } from "@/component/markets/gold-bubble-card";
import { MarketCategorySkeleton } from "@/component/markets/market-category-skeleton";
import { MarketDetailDrawer } from "@/component/markets/market-detail-drawer";
import { MarketRankingDrawer } from "@/component/markets/market-ranking-drawer";
import { MarketQuoteCard } from "@/component/markets/quote-row";
import { PageHeader } from "@/component/page-header";
import { useApp } from "@/component/providers";
import { QuoteSkeleton } from "@/component/skeleton";
import type { MarketCatalogItem } from "@/model/market";
import { catalogMap, marketLabel } from "@/utils/market-catalog";
import { goldSectionLabels, MARKET_PAGES, type MarketPage } from "@/utils/market-pages";
import type { MarketRange } from "@/utils/market-history";
import { rankMarketItems } from "@/utils/market-ranking";
import { fetchMarkets, marketCatalogQuery, marketRankingQuery, marketReturnsQuery, marketsQuery, queryKeys } from "@/utils/queries";

const domesticGoldIds = ["gold18", "gold24", "mesghal", "emami", "bahar", "half", "quarter"];

const categoryByPage = {
  crypto: "crypto",
  stocks: "stocks",
  leveraged: "iranLeveraged",
} as const;

export function MarketCategoryView({ market }: { market: MarketPage }) {
  const { dict, locale } = useApp();
  const fa = locale === "fa";
  const queryClient = useQueryClient();
  const [detail, setDetail] = useState<{ id: string; visible: boolean } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState(false);
  const [rankingOpen, setRankingOpen] = useState(false);
  const [range, setRange] = useState<MarketRange | null>(null);
  const filterTrigger = useRef<HTMLButtonElement>(null);
  const rangeLabels = {
    month: dict.returnMonth,
    quarter: dict.returnQuarter,
    half: dict.returnHalf,
    year: dict.returnYear,
  };
  const catalog = useQuery(marketCatalogQuery());
  const items = catalog.data?.items ?? [];
  const byId = catalogMap(items);
  const goldLabels = goldSectionLabels(locale);
  const sections = market !== "gold" ? [{
    id: market,
    title: null,
    items: items.filter((item) => item.category === categoryByPage[market]),
  }] : [
    {
      id: "online-gold",
      title: goldLabels.online,
      items: items.filter((item) => item.category === "onlineGold"),
    },
    {
      id: "domestic-gold",
      title: goldLabels.domestic,
      items: domesticGoldIds.map((id) => byId[id]).filter((item): item is MarketCatalogItem => Boolean(item)),
    },
    {
      id: "gold-funds",
      title: goldLabels.funds,
      items: items.filter((item) => item.category === "goldFunds"),
    },
  ];
  const sectionIds = sections.flatMap((section) => section.items.map((item) => item.id));
  const ranking = useQuery(marketRankingQuery(range ? sectionIds : []));
  const rankedReturns = new Map((ranking.data?.rows ?? []).map((row) => [row.id, row]));
  const ids = [...new Set([
    ...sectionIds,
    ...(market === "gold" ? ["gold", "usdt"].filter((id) => Boolean(byId[id])) : []),
  ])];
  const quotes = useQuery(marketsQuery(ids));
  const waitingForPrices = catalog.isPending || (ids.length > 0 && quotes.isPending);
  const detailId = detail?.id ?? "";
  const history = useQuery({ ...marketReturnsQuery(detailId), enabled: Boolean(detailId) });
  const prices = new Map((quotes.data?.quotes ?? []).map((quote) => [quote.id, quote]));
  const title = MARKET_PAGES[market][locale];
  const updatedAt = quotes.data?.updatedAt;
  const latestTime = updatedAt ? new Date(updatedAt).toLocaleTimeString(fa ? "fa-IR" : "en-US") : "";

  function closeRanking() {
    setRankingOpen(false);
    filterTrigger.current?.focus();
  }

  function selectRange(next: MarketRange) {
    if (range === next && (ranking.isError || ranking.data?.failedBatches)) void ranking.refetch();
    setRange(next);
    closeRanking();
  }

  async function refresh() {
    if (refreshing || ids.length === 0) return;
    setRefreshing(true);
    setRefreshError(false);
    try {
      queryClient.setQueryData(queryKeys.markets(ids), await fetchMarkets(ids, true));
    } catch {
      setRefreshError(true);
    } finally {
      setRefreshing(false);
    }
  }

  function openDetail(id: string) {
    setDetail({ id, visible: false });
    requestAnimationFrame(() => setDetail((current) => current?.id === id ? { id, visible: true } : current));
  }

  function closeDetail() {
    const id = detail?.id;
    if (!id) return;
    setDetail({ id, visible: false });
    window.setTimeout(
      () => setDetail((current) => current?.id === id && !current.visible ? null : current),
      280,
    );
  }

  return (
    <main className="px-4 pb-6">
      <PageHeader className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/markets" aria-label={dict.back} className="card flex h-11 w-11 shrink-0 items-center justify-center">
            <ArrowLeft size={18} className="rtl:rotate-180" aria-hidden="true" />
          </Link>
          <h1 className="text-2xl font-bold">{title}</h1>
        </div>
        <div className="ms-auto flex shrink-0 items-center gap-3">
          {range ? (
            <button
              type="button"
              aria-label={fa ? "حذف فیلتر" : "Clear filter"}
              className="card flex h-11 items-center justify-center gap-1 whitespace-nowrap px-2.5 text-[11px] font-semibold"
              onClick={() => {
                setRange(null);
                filterTrigger.current?.focus();
              }}
            >
              <X size={16} aria-hidden="true" />
              {fa ? "حذف فیلتر" : "Clear filter"}
            </button>
          ) : null}
          <button
            ref={filterTrigger}
            type="button"
            aria-label={fa ? "فیلتر بیشترین بازده" : "Filter by highest return"}
            title={fa ? "بیشترین بازده" : "Highest return"}
            aria-haspopup="dialog"
            aria-expanded={rankingOpen}
            aria-pressed={range !== null}
            className="card accent-toggle flex h-11 w-11 items-center justify-center transition-colors"
            disabled={sectionIds.length === 0}
            onClick={() => setRankingOpen(true)}
          >
            <SlidersHorizontal size={18} aria-hidden="true" />
          </button>
          <RefreshButton aria-label={dict.lastUpdate} disabled={refreshing || ids.length === 0} onClick={refresh} />
        </div>
      </PageHeader>
      {market === "gold" && !waitingForPrices ? <GoldBubbleCard prices={prices} locale={locale} /> : null}
      {latestTime ? <p className="muted mb-4 text-xs">{dict.lastUpdate}: {latestTime}</p> : null}
      {range ? (
        <p className="muted mb-4 text-xs" role="status">
          {fa ? "بیشترین بازده" : "Highest return"} · {rangeLabels[range]}
          {ranking.isPending
            ? (fa ? " · در حال دریافت بازده‌ها…" : " · Loading returns…")
            : ranking.isError || ranking.data?.failedBatches
              ? (fa ? " · دریافت بازده بعضی آیتم‌ها ممکن نشد" : " · Some returns could not be loaded")
              : ""}
        </p>
      ) : null}
      {catalog.isError || quotes.isError || refreshError ? (
        <p className="card mb-4 p-4 text-center text-sm text-danger" role="status">{dict.error}</p>
      ) : null}
      {waitingForPrices ? (
        <MarketCategorySkeleton market={market} locale={locale} />
      ) : catalog.data ? (
        <div className="space-y-6">
          {sections.map((section) => (
            <section key={section.id} aria-label={section.title ?? title} className="space-y-3">
              {section.title ? <h2 className="text-base font-bold">{section.title}</h2> : null}
              {section.items.length === 0 ? (
                <p className="card muted p-4 text-center text-sm">{fa ? "آیتمی پیدا نشد" : "No markets found"}</p>
              ) : (range && ranking.data
                ? rankMarketItems(section.items, rankedReturns, range)
                : section.items).map((item) => {
                const quote = prices.get(item.id);
                const label = marketLabel(item, locale);
                return quote ? (
                  <MarketQuoteCard
                    key={item.id}
                    quote={quote}
                    locale={locale}
                    label={label}
                    staleLabel={dict.stale}
                    lowLabel={dict.lowPrice}
                    highLabel={dict.highPrice}
                    onOpen={() => openDetail(item.id)}
                    periodReturn={range && ranking.data ? {
                      label: `${fa ? "بازده" : "Return"} · ${rangeLabels[range]}`,
                      value: rankedReturns.get(item.id)?.[range] ?? null,
                    } : undefined}
                  />
                ) : quotes.isFetching ? (
                  <QuoteSkeleton key={item.id} count={1} />
                ) : (
                  <div key={item.id} className="card quote-card flex items-center justify-between p-4">
                    <p className="font-semibold">{label}</p>
                    <span className="muted text-xs">—</span>
                  </div>
                );
              })}
            </section>
          ))}
        </div>
      ) : null}
      {rankingOpen ? (
        <MarketRankingDrawer
          locale={locale}
          dict={dict}
          range={range}
          labels={rangeLabels}
          onSelect={selectRange}
          onClose={closeRanking}
        />
      ) : null}
      {detail ? (
        <MarketDetailDrawer
          visible={detail.visible}
          quote={prices.get(detail.id)}
          locale={locale}
          dict={dict}
          returnsState={history.isPending ? "loading" : (history.data ?? {
            id: detail.id, month: null, quarter: null, half: null, year: null,
          })}
          catalogItems={items}
          categories={catalog.data?.categories ?? []}
          onClose={closeDetail}
        />
      ) : null}
    </main>
  );
}
