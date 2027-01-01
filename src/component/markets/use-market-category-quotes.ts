import { useState } from "react";
import { useQuery, useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import type { IranEquities, IranIndex } from "@/model/iran-equities";
import type { MarketCatalogItem, MarketCatalogResponse, MarketQuote } from "@/model/market";
import { isIranListedCategory } from "@/utils/market-catalog";
import { metalReferenceIds, type PreciousMetal } from "@/utils/market-pages";
import { cachedClientQuotes, fetchMarkets, marketReturnsQuery, marketsQuery, queryKeys } from "@/utils/queries";
import { usePullToRefresh } from "@/utils/use-pull-to-refresh";
import { useVisibleMarketIds } from "@/utils/use-visible-market-ids";

/** Owns visible quote requests, reference quotes, cache fallback, detail requests and refresh. */
export function useMarketCategoryQuotes({
  isIran, isMetalMarket, metal, catalog, byId, listedIds, pageVisible, iranEquities, iranIndex, detailId,
}: {
  isIran: boolean;
  isMetalMarket: boolean;
  metal?: PreciousMetal;
  catalog?: MarketCatalogResponse;
  byId: Record<string, MarketCatalogItem | undefined>;
  listedIds: string[];
  pageVisible: boolean;
  iranEquities: UseQueryResult<IranEquities>;
  iranIndex: UseQueryResult<IranIndex>;
  detailId: string;
}) {
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState(false);
  const visibleListedIds = useVisibleMarketIds(listedIds);
  const ids = [...new Set([
    ...visibleListedIds,
    ...(isMetalMarket && metal ? metalReferenceIds(metal).filter(id => Boolean(byId[id]) || catalog?.inactiveItems?.some(item => item.id === id)) : []),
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

  function loadingQuoteFor(item: MarketCatalogItem, quote: MarketQuote | undefined) {
    return !quote && (
      item.category === "iranStocks"
        ? !iranEquities.data && !iranEquities.isError
        : !quotes.isError && (
          !ids.includes(item.id) ||
          quotes.isPending ||
          quotes.isFetching ||
          quotes.isPlaceholderData
        )
    );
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

  usePullToRefresh(refresh, pageVisible);
  return { ids, quotes, prices, quoteFor, loadingQuoteFor, waitingForFundQuotes, history, detailExchange, refresh, refreshing, refreshError };
}
