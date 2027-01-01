"use client";

import { type ReactNode, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ChevronDown, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { RefreshButton } from "@/component/action-icons";
import { IranIndustryDrawer } from "@/component/markets/iran-industry-drawer";
import { IranMarketHub } from "@/component/markets/iran-market-hub";
import { IranMarketOverview } from "@/component/markets/iran-market-overview";
import { CryptoSentimentCard } from "@/component/markets/crypto-sentiment-card";
import { GoldBubbleCard } from "@/component/markets/gold-bubble-card";
import { PreciousMetalHub, PreciousMetalSearch } from "@/component/markets/precious-metal-hub";
import { MarketCategorySkeleton } from "@/component/markets/market-category-skeleton";
import { MarketDetailDrawer } from "@/component/markets/market-detail-drawer";
import { MarketRankingDrawer } from "@/component/markets/market-ranking-drawer";
import { MarketQuoteCard } from "@/component/markets/quote-row";
import { PageHeader } from "@/component/page-header";
import { useApp } from "@/component/providers";
import type { IranEquities, IranIndex } from "@/model/iran-equities";
import type { MarketCatalogItem, MarketQuote } from "@/model/market";
import { api } from "@/utils/client";
import { IRAN_MARKET_GROUPS, iranMarketGroup, type IranMarketGroupId } from "@/utils/iran-market-groups";
import { catalogMap, isIranListedCategory, marketKindBadge, marketLabel, normalizeMarketSearch } from "@/utils/market-catalog";
import { metalMarketTitle, metalReferenceIds, preciousMetalSections, MARKET_PAGES, type MarketPage, type PreciousMetal } from "@/utils/market-pages";
import { preferredIranTradingQuote } from "@/utils/iran-trading";
import type { MarketRange } from "@/utils/market-history";
import { rankMarketItems } from "@/utils/market-ranking";
import { cachedClientQuotes, fetchMarkets, marketCatalogQuery, marketRankingQuery, marketReturnsQuery, marketsQuery, queryKeys } from "@/utils/queries";
import { usePageVisible } from "@/utils/use-page-visible";
import { usePullToRefresh } from "@/utils/use-pull-to-refresh";
import { useVisibleMarketIds } from "@/utils/use-visible-market-ids";

const categoryByPage = {
  currency: "currency",
  crypto: "crypto",
  stocks: "stocks",
} as const;

type MarketSection = {
  id: string;
  title: string | null;
  items: MarketCatalogItem[];
  marketCap?: number;
};

function iranSearchKey(value: string) {
  return normalizeMarketSearch(value).replace(/[\s\u200c]/g, "");
}

function iranItemMatches(item: MarketCatalogItem, needle: string, locale: "fa" | "en") {
  if (!needle) return true;
  return [item.fa, item.en, item.keywords ?? "", marketLabel(item, locale), item.id]
    .some((value) => iranSearchKey(value).includes(needle));
}

export function MarketCategoryView({ market, metal }: { market: MarketPage; metal?: PreciousMetal }) {
  const { dict, locale } = useApp();
  const fa = locale === "fa";
  const isIran = market === "iran";
  const isMetalMarket = market === "gold";
  const isMetalHub = isMetalMarket && !metal;
  const [search, setSearch] = useState("");
  const [iranGroup, setIranGroup] = useState<IranMarketGroupId | null>(null);
  const [stockIndustry, setStockIndustry] = useState("all");
  const [industryOpen, setIndustryOpen] = useState(false);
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
  const hiddenCategories = new Set(catalog.data?.inactiveCategories?.map(category => category.id));
  const iranGroups = IRAN_MARKET_GROUPS.filter(group => !hiddenCategories.has(group.category));
  if (catalog.data?.categoryOrderCustomized) {
    const ranks = new Map(catalog.data.categories.map((category, index) => [category.id, index]));
    iranGroups.sort((a, b) => (ranks.get(a.category) ?? 999) - (ranks.get(b.category) ?? 999));
  }
  const byId = catalogMap(items);
  const pageVisible = usePageVisible();
  const iranEquities = useQuery({
    queryKey: ["iran-equities"],
    queryFn: ({ signal }) => api<IranEquities>("/api/markets/iran", { signal }),
    enabled: isIran && pageVisible,
    refetchInterval: pageVisible ? 90_000 : false,
    refetchIntervalInBackground: false,
  });
  const iranIndex = useQuery({
    queryKey: ["iran-index"],
    queryFn: ({ signal }) => api<IranIndex>("/api/markets/iran?view=index", { signal }),
    enabled: isIran && pageVisible,
    refetchInterval: pageVisible ? 45_000 : false,
    refetchIntervalInBackground: false,
  });
  const needle = iranSearchKey(search);
  const iranCounts = Object.fromEntries(IRAN_MARKET_GROUPS.map((group) => [
    group.id,
    items.filter((item) => item.category === group.category).length,
  ])) as Record<IranMarketGroupId, number>;
  const iranCatalogItems = items.filter((item) => isIranListedCategory(item.category));
  const iranHubSearch = isIran && !iranGroup && Boolean(needle);
  const iranGroupMeta = iranMarketGroup(iranGroup);
  // If the server itself cannot respond, keep the local catalog searchable.
  const iranStockGroups = iranEquities.data?.groups ?? (isIran && iranEquities.isError ? [{
    id: "all-stocks", fa: "سهام بورس", en: "Iranian stocks", marketCap: 0,
    ids: items.filter(item => item.category === "iranStocks").map(item => item.id),
  }] : []);
  const stockItems = (stockIndustry === "all"
    ? iranStockGroups.flatMap((group) => group.ids)
    : iranStockGroups.find((group) => group.id === stockIndustry)?.ids ?? []
  ).map((id) => byId[id]).filter((item): item is MarketCatalogItem => Boolean(item));
  if (catalog.data?.itemOrderCustomized) {
    const ranks = new Map(items.map((item, index) => [item.id, index]));
    stockItems.sort((a, b) => (ranks.get(a.id) ?? 999) - (ranks.get(b.id) ?? 999));
  }
  const iranGroupItems = !iranGroupMeta
    ? []
    : iranGroupMeta.category === "iranStocks"
      ? stockItems
      : items.filter((item) => item.category === iranGroupMeta.category);
  const iranVisibleItems = (iranHubSearch ? iranCatalogItems : iranGroupItems)
    .filter((item) => iranItemMatches(item, needle, locale));
  const iranSections: MarketSection[] = isIran && (iranGroup || iranHubSearch)
    ? [{ id: iranGroup ?? "search", title: iranHubSearch ? (fa ? "نتایج جست‌وجو" : "Search results") : null, items: iranVisibleItems }]
    : [];
  const sections: MarketSection[] = market === "iran" ? iranSections : market !== "gold" ? [{
    id: market,
    title: null,
    items: items.filter((item) => item.category === categoryByPage[market]),
  }] : preciousMetalSections(items, locale, metal, search, catalog.data);
  const sectionIds = sections.flatMap((section) => section.items.map((item) => item.id));
  const ranking = useQuery(marketRankingQuery(range ? [...sectionIds].sort() : []));
  const rankedReturns = new Map((ranking.data?.rows ?? []).map((row) => [row.id, row]));
  const listedIds = [...new Set([
    ...(isIran
      ? iranVisibleItems.filter((item) => item.category !== "iranStocks").map((item) => item.id)
      : sectionIds),
  ])];
  const visibleListedIds = useVisibleMarketIds(listedIds);
  const ids = [...new Set([
    ...visibleListedIds,
    ...(isMetalMarket && metal ? metalReferenceIds(metal).filter(id => Boolean(byId[id]) || catalog.data?.inactiveItems?.some(item => item.id === id)) : []),
  ])];
  const quotes = useQuery({
    ...marketsQuery(ids),
    enabled: pageVisible && ids.length > 0,
  });
  const storedQuotes = cachedClientQuotes([...listedIds, ...ids]);
  const quotedIds = new Set([
    ...storedQuotes.map((quote) => quote.id),
    ...(quotes.data?.quotes ?? []).map((quote) => quote.id),
  ]);
  const quotesCoverIds = ids.length === 0 || ids.every((id) => quotedIds.has(id));
  const waitingForFundQuotes = ids.length > 0 && !quotesCoverIds && !quotes.isError && (
    quotes.isPending || quotes.isFetching || quotes.isPlaceholderData
  );
  const waitingForStockQuotes = (iranGroup === "stocks" || iranHubSearch) && !iranEquities.data && iranEquities.isPending;
  const waitingForPrices = catalog.isPending;
  const waitingForIranList = isIran && Boolean(iranGroup || iranHubSearch) && (
    waitingForStockQuotes || waitingForFundQuotes
  );
  const detailId = detail?.id ?? "";
  const history = useQuery({ ...marketReturnsQuery(detailId), enabled: Boolean(detailId) });
  // Stocks on the industry board normally use Shakhesban. Query the exchange
  // only for the open detail, rather than requesting every listed stock.
  const detailExchange = useQuery({
    ...marketsQuery(detailId ? [detailId] : []),
    enabled: pageVisible && Boolean(detailId && byId[detailId]?.category === "iranStocks"),
  });
  const prices = new Map([
    ...(iranEquities.data?.quotes ?? []).map((quote) => iranEquities.isError ? { ...quote, stale: true } : quote),
    ...storedQuotes,
    ...(quotes.data?.quotes ?? []).map((quote) => quotes.isError ? { ...quote, stale: true } : quote),
  ].map((quote) => [quote.id, quote]));
  function quoteFor(item: MarketCatalogItem | undefined): MarketQuote | undefined {
    if (!item) return undefined;
    const existing = prices.get(item.id);
    if (existing) return existing;
    // Trading hours and watchlist controls remain available during quote outages.
    if (isIranListedCategory(item.category) || isMetalMarket) {
      const stillLoading = item.category === "iranStocks"
        ? !iranEquities.data && !iranEquities.isError
        : !quotes.isError && (
          !ids.includes(item.id) ||
          (!quotedIds.has(item.id) && (quotes.isPending || quotes.isFetching || quotes.isPlaceholderData))
        );
      if (stillLoading) return undefined;
      return { id: item.id, unit: item.unit, logo: item.logo, stale: true, price: 0, changePercent: null, high: null, low: null, updatedAt: "", sourceUpdatedAt: null };
    }
    return undefined;
  }
  const title = isMetalMarket && metal ? metalMarketTitle(metal, locale) : MARKET_PAGES[market][locale];
  const updatedAt = isIran
    ? iranEquities.data?.updatedAt ?? (iranEquities.data?.source === "catalog" ? undefined : iranEquities.dataUpdatedAt)
    : quotes.data?.updatedAt;
  const latestTime = updatedAt ? new Date(updatedAt).toLocaleTimeString(fa ? "fa-IR" : "en-US") : "";
  const showIranHub = isIran && !iranGroup && !needle;

  function closeRanking() {
    setRankingOpen(false);
    filterTrigger.current?.focus();
  }

  function selectRange(next: MarketRange) {
    if (range === next && (ranking.isError || ranking.data?.failedBatches)) void ranking.refetch();
    setRange(next);
    closeRanking();
  }

  function openIranGroup(id: IranMarketGroupId | null) {
    setIranGroup(id);
    setStockIndustry("all");
    setIndustryOpen(false);
    setSearch("");
    setRange(null);
  }

  async function refresh() {
    if (refreshing || (!isIran && ids.length === 0)) return;
    setRefreshing(true);
    setRefreshError(false);
    try {
      const requests = [];
      if (ids.length > 0) {
        requests.push(fetchMarkets(ids, true).then((data) => queryClient.setQueryData(queryKeys.markets(ids), data)));
      }
      if (isIran) {
        requests.push(iranEquities.refetch({ throwOnError: true }), iranIndex.refetch());
      }
      const results = await Promise.allSettled(requests);
      setRefreshError(results.some((result) => result.status === "rejected"));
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

  usePullToRefresh(refresh, pageVisible);

  return (
    <main className="px-4 pb-6">
      <PageHeader className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex min-w-0 items-center gap-3">
          {isIran && iranGroup ? (
            <button
              type="button"
              aria-label={fa ? "بازگشت به بورس" : "Back to Iran market"}
              className="card flex h-11 w-11 shrink-0 items-center justify-center"
              onClick={() => openIranGroup(null)}
            >
              <ArrowLeft size={18} className="rtl:rotate-180" aria-hidden="true" />
            </button>
          ) : (
            <Link href={isMetalMarket && metal ? "/markets/gold" : "/markets"} aria-label={dict.back} className="card flex h-11 w-11 shrink-0 items-center justify-center">
              <ArrowLeft size={18} className="rtl:rotate-180" aria-hidden="true" />
            </Link>
          )}
          <h1 className="text-2xl font-bold">{iranGroupMeta ? iranGroupMeta[locale] : title}</h1>
        </div>
        {!isMetalHub ? <div className="ms-auto flex shrink-0 items-center gap-3">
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
          <RefreshButton aria-label={dict.lastUpdate} disabled={refreshing || (!isIran && ids.length === 0)} onClick={refresh} />
        </div> : null}
      </PageHeader>
      {isMetalMarket ? <PreciousMetalSearch locale={locale} query={search} onSearch={setSearch} /> : null}
      {isMetalHub ? <PreciousMetalHub locale={locale} items={catalog.data?.items} policy={catalog.data} /> : null}
      {market === "crypto" ? <CryptoSentimentCard locale={locale} /> : null}
      {isMetalMarket && metal && !waitingForPrices ? <GoldBubbleCard prices={prices} locale={locale} metal={metal} /> : null}
      {isIran ? (
        <IranMarketOverview
          locale={locale}
          index={iranIndex.data}
          loading={iranIndex.isPending}
          unavailable={iranIndex.isError}
          query={search}
          onSearch={setSearch}
          industryFilter={iranGroup === "stocks" ? {
            active: stockIndustry !== "all",
            open: industryOpen,
            onOpen: () => setIndustryOpen(true),
          } : undefined}
        />
      ) : null}
      {latestTime && (!isMetalHub || Boolean(needle)) ? <p className="muted mb-4 text-xs">{dict.lastUpdate}: {latestTime}</p> : null}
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
      {catalog.isError || (!isIran && (quotes.isError || refreshError)) ? (
        <p className="card mb-4 p-4 text-center text-sm text-danger" role="status">{dict.error}</p>
      ) : null}
      {isIran && (quotes.isError || refreshError) && !catalog.isError ? (
        <p className="card mb-4 p-4 text-center text-sm text-danger" role="status">
          {fa ? "در حال اتصال؛ دریافت بخشی از قیمت‌های بورس ممکن نشد." : "Connecting; some market prices could not be refreshed."}
        </p>
      ) : null}
      {isIran && (iranEquities.isError || iranEquities.data?.source === "cache" || iranEquities.data?.source === "catalog") ? (
        <p className="card mb-4 p-4 text-center text-sm text-danger" role="status">
          {iranEquities.data?.source === "cache"
            ? (fa ? "در حال اتصال؛ آخرین اطلاعات موجود نمایش داده می‌شود." : "Connecting; showing the last available data.")
            : (fa ? "در حال اتصال؛ قیمت بعضی سهام در دسترس نیست." : "Connecting; some stock prices are unavailable.")}
        </p>
      ) : null}
      {waitingForPrices && !isMetalHub ? (
        <MarketCategorySkeleton market={market} locale={locale} metal={metal} />
      ) : catalog.data ? (
        <div className="space-y-6">
          {showIranHub ? (
            <IranMarketHub locale={locale} counts={iranCounts} groups={iranGroups} onSelect={openIranGroup} />
          ) : null}
          {((isIran && needle && iranVisibleItems.length === 0 && !waitingForIranList) || (isMetalMarket && needle && sectionIds.length === 0)) ? (
            <p className="card muted p-4 text-center text-sm" role="status">{dict.noMarketResults}</p>
          ) : null}
          {sections.map((section, index) => (
            <MarketGroup
              key={section.id}
              title={section.title}
              label={section.title ?? title}
              expandable={section.marketCap !== undefined && !needle}
              initiallyOpen={index === 0}
            >
              {() => section.items.length === 0 ? (
                <p className="card muted p-4 text-center text-sm">{fa ? "آیتمی پیدا نشد" : "No markets found"}</p>
              ) : (range && ranking.data
                ? rankMarketItems(section.items, rankedReturns, range)
                : section.items).map((item) => {
                const quote = quoteFor(item);
                const label = marketLabel(item, locale);
                const loadingQuote = !quote && (
                  item.category === "iranStocks"
                    ? !iranEquities.data && !iranEquities.isError
                    : !quotes.isError && (
                      !ids.includes(item.id) ||
                      quotes.isPending ||
                      quotes.isFetching ||
                      quotes.isPlaceholderData
                    )
                );
                return (
                  <MarketQuoteCard
                    key={item.id}
                    marketId={item.id}
                    quote={quote}
                    logo={item.logo}
                    loading={loadingQuote}
                    locale={locale}
                    label={label}
                    marketCategory={item.category}
                    kindBadge={marketKindBadge(item, locale)}
                    recommended={market === "gold" && (item.id === "wallgold" || item.id === "gf_ayar")}
                    staleLabel={dict.stale}
                    lowLabel={dict.lowPrice}
                    highLabel={dict.highPrice}
                    onOpen={() => openDetail(item.id)}
                    periodReturn={range && ranking.data ? {
                      label: `${fa ? "بازده" : "Return"} · ${rangeLabels[range]}`,
                      value: rankedReturns.get(item.id)?.[range] ?? null,
                    } : undefined}
                  />
                );
              })}
            </MarketGroup>
          ))}
        </div>
      ) : null}
      {industryOpen ? (
        <IranIndustryDrawer
          locale={locale}
          dict={dict}
          selected={stockIndustry}
          options={[
            {
              id: "all",
              label: fa ? "همه نمادها" : "All symbols",
              count: iranStockGroups.reduce((sum, group) => sum + group.ids.length, 0),
            },
            ...iranStockGroups.map((group) => ({
              id: group.id,
              label: group[locale],
              count: group.ids.length,
            })),
          ]}
          onSelect={(id) => {
            setStockIndustry(id);
            setIndustryOpen(false);
          }}
          onClose={() => setIndustryOpen(false)}
        />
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
          quote={preferredIranTradingQuote(
            quoteFor(byId[detail.id]),
            byId[detail.id]?.category === "iranStocks" && !detailExchange.isError
              ? detailExchange.data?.quotes.find(quote => quote.id === detail.id)
              : undefined,
          )}
          locale={locale}
          dict={dict}
          returnsState={history.isPending ? "loading" : (history.data ?? {
            id: detail.id, month: null, quarter: null, half: null, year: null,
          })}
          catalogItems={items}
          categories={catalog.data?.categories ?? []}
          prices={isMetalMarket && metal === "gold" ? prices : undefined}
          onClose={closeDetail}
        />
      ) : null}
    </main>
  );
}

function MarketGroup({
  title,
  label,
  expandable,
  initiallyOpen,
  children,
}: {
  title: string | null;
  label: string;
  expandable: boolean;
  initiallyOpen: boolean;
  children: () => ReactNode;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <section aria-label={label} className="space-y-3">
      {expandable ? (
        <h2>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="card flex w-full items-center justify-between gap-3 p-4 text-start text-base font-bold"
          >
            {title}
            <ChevronDown size={18} aria-hidden="true" className={open ? "rotate-180" : ""} />
          </button>
        </h2>
      ) : title ? <h2 className="text-base font-bold">{title}</h2> : null}
      {!expandable || open ? children() : null}
    </section>
  );
}
