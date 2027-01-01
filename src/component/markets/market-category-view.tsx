"use client";

import { useRef, useState } from "react";
import { ArrowLeft, SlidersHorizontal, X } from "lucide-react";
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
import { PageHeader } from "@/component/page-header";
import { useApp } from "@/component/providers";
import type { IranMarketGroupId } from "@/utils/iran-market-groups";
import { metalMarketTitle, MARKET_PAGES, type MarketPage, type PreciousMetal } from "@/utils/market-pages";
import { preferredIranTradingQuote } from "@/utils/iran-trading";
import type { MarketRange } from "@/utils/market-history";
import { MarketCategoryList } from "./market-category-list";
import { useMarketCategoryData } from "./use-market-category-data";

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
  const [detail, setDetail] = useState<{ id: string; visible: boolean } | null>(null);
  const [rankingOpen, setRankingOpen] = useState(false);
  const [range, setRange] = useState<MarketRange | null>(null);
  const filterTrigger = useRef<HTMLButtonElement>(null);
  const rangeLabels = {
    month: dict.returnMonth,
    quarter: dict.returnQuarter,
    half: dict.returnHalf,
    year: dict.returnYear,
  };
  const {
    catalog, items, byId, iranGroups, needle, iranCounts, iranGroupMeta, iranStockGroups,
    iranVisibleItems, sections, sectionIds, ranking, rankedReturns, ids, quotes, prices,
    quoteFor, loadingQuoteFor, history, detailExchange, waitingForPrices, waitingForIranList,
    iranEquities, iranIndex, refreshing, refreshError, refresh, showIranHub,
  } = useMarketCategoryData({ market, metal, locale, search, iranGroup, stockIndustry, range, detailId: detail?.id ?? "" });

  const title = isMetalMarket && metal ? metalMarketTitle(metal, locale) : MARKET_PAGES[market][locale];
  const updatedAt = isIran
    ? iranEquities.data?.updatedAt ?? (iranEquities.data?.source === "catalog" ? undefined : iranEquities.dataUpdatedAt)
    : quotes.data?.updatedAt;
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

  function openIranGroup(id: IranMarketGroupId | null) {
    setIranGroup(id);
    setStockIndustry("all");
    setIndustryOpen(false);
    setSearch("");
    setRange(null);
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
          <MarketCategoryList sections={sections} title={title} needle={needle} range={range} rangeLabels={rangeLabels}
            rankingReady={Boolean(ranking.data)} rankedReturns={rankedReturns} quoteFor={quoteFor}
            loadingQuoteFor={loadingQuoteFor} locale={locale} dict={dict} market={market} onOpen={openDetail} />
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
