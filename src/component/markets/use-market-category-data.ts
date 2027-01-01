import { useQuery } from "@tanstack/react-query";
import type { Locale } from "@/model/constants";
import type { IranEquities, IranIndex } from "@/model/iran-equities";
import { api } from "@/utils/client";
import type { IranMarketGroupId } from "@/utils/iran-market-groups";
import type { MarketPage, PreciousMetal } from "@/utils/market-pages";
import type { MarketRange } from "@/utils/market-history";
import { marketCatalogQuery, marketRankingQuery } from "@/utils/queries";
import { usePageVisible } from "@/utils/use-page-visible";
import { marketCategorySections } from "./market-category-sections";
import { useMarketCategoryQuotes } from "./use-market-category-quotes";

export function useMarketCategoryData({
  market, metal, locale, search, iranGroup, stockIndustry, range, detailId,
}: {
  market: MarketPage;
  metal?: PreciousMetal;
  locale: Locale;
  search: string;
  iranGroup: IranMarketGroupId | null;
  stockIndustry: string;
  range: MarketRange | null;
  detailId: string;
}) {
  const isIran = market === "iran";
  const isMetalMarket = market === "gold";
  const catalog = useQuery(marketCatalogQuery());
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
  const sectionData = marketCategorySections({
    market, metal, locale, search, iranGroup, stockIndustry,
    catalog: catalog.data, iranEquities: iranEquities.data, iranError: iranEquities.isError,
  });
  const { sectionIds, byId, listedIds, iranHubSearch } = sectionData;
  const ranking = useQuery(marketRankingQuery(range ? [...sectionIds].sort() : []));
  const rankedReturns = new Map((ranking.data?.rows ?? []).map((row) => [row.id, row]));
  const quoteState = useMarketCategoryQuotes({
    isIran, isMetalMarket, metal, catalog: catalog.data, byId, listedIds,
    pageVisible, iranEquities, iranIndex, detailId,
  });
  const { waitingForFundQuotes } = quoteState;
  const waitingForStockQuotes = (iranGroup === "stocks" || iranHubSearch) && !iranEquities.data && iranEquities.isPending;
  const waitingForPrices = catalog.isPending;
  const waitingForIranList = isIran && Boolean(iranGroup || iranHubSearch) && (
    waitingForStockQuotes || waitingForFundQuotes
  );
  return {
    ...sectionData, ...quoteState, catalog, iranEquities, iranIndex, ranking, rankedReturns,
    waitingForPrices, waitingForIranList,
  };
}
