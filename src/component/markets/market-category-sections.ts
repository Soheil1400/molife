import type { IranEquities } from "@/model/iran-equities";
import type { Locale } from "@/model/constants";
import type { MarketCatalogItem, MarketCatalogResponse } from "@/model/market";
import { IRAN_MARKET_GROUPS, iranMarketGroup, type IranMarketGroupId } from "@/utils/iran-market-groups";
import { catalogMap, isIranListedCategory, marketLabel, normalizeMarketSearch } from "@/utils/market-catalog";
import { preciousMetalSections, type MarketPage, type PreciousMetal } from "@/utils/market-pages";

const categoryByPage = {
  currency: "currency",
  crypto: "crypto",
  stocks: "stocks",
} as const;

export type MarketSection = {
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

/** Browse only visible catalog entries. Quote reference IDs are handled separately. */
export function marketCategorySections({
  market, metal, locale, search, iranGroup, stockIndustry, catalog, iranEquities, iranError,
}: {
  market: MarketPage;
  metal?: PreciousMetal;
  locale: Locale;
  search: string;
  iranGroup: IranMarketGroupId | null;
  stockIndustry: string;
  catalog?: MarketCatalogResponse;
  iranEquities?: IranEquities;
  iranError: boolean;
}) {
  const isIran = market === "iran";
  const fa = locale === "fa";
  const items = catalog?.items ?? [];
  const hiddenCategories = new Set(catalog?.inactiveCategories?.map(category => category.id));
  const iranGroups = IRAN_MARKET_GROUPS.filter(group => !hiddenCategories.has(group.category));
  if (catalog?.categoryOrderCustomized) {
    const ranks = new Map(catalog.categories.map((category, index) => [category.id, index]));
    iranGroups.sort((a, b) => (ranks.get(a.category) ?? 999) - (ranks.get(b.category) ?? 999));
  }
  const byId = catalogMap(items);
  const needle = iranSearchKey(search);
  const iranCounts = Object.fromEntries(IRAN_MARKET_GROUPS.map((group) => [
    group.id,
    items.filter((item) => item.category === group.category).length,
  ])) as Record<IranMarketGroupId, number>;
  const iranCatalogItems = items.filter((item) => isIranListedCategory(item.category));
  const iranHubSearch = isIran && !iranGroup && Boolean(needle);
  const iranGroupMeta = iranMarketGroup(iranGroup);
  // If the server itself cannot respond, keep the local catalog searchable.
  const iranStockGroups = iranEquities?.groups ?? (isIran && iranError ? [{
    id: "all-stocks", fa: "سهام بورس", en: "Iranian stocks", marketCap: 0,
    ids: items.filter(item => item.category === "iranStocks").map(item => item.id),
  }] : []);
  const stockItems = (stockIndustry === "all"
    ? iranStockGroups.flatMap((group) => group.ids)
    : iranStockGroups.find((group) => group.id === stockIndustry)?.ids ?? []
  ).map((id) => byId[id]).filter((item): item is MarketCatalogItem => Boolean(item));
  if (catalog?.itemOrderCustomized) {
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
  }] : preciousMetalSections(items, locale, metal, search, catalog);
  const sectionIds = sections.flatMap((section) => section.items.map((item) => item.id));
  const listedIds = [...new Set([
    ...(isIran
      ? iranVisibleItems.filter((item) => item.category !== "iranStocks").map((item) => item.id)
      : sectionIds),
  ])];
  return {
    items, byId, iranGroups, needle, iranCounts, iranHubSearch, iranGroupMeta,
    iranStockGroups, iranVisibleItems, sections, sectionIds, listedIds,
    showIranHub: isIran && !iranGroup && !needle,
  };
}
