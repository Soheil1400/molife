import type {
  MarketCatalogItem,
  MarketCategoryId,
  MarketUnit,
} from "@/model/market";

export type { MarketCatalogItem, MarketCategoryId, MarketUnit };

export const DEFAULT_MARKET_IDS = [
  "usdt",
  "wallgold",
  "gold",
  "sp500",
  "nvda",
  "ant",
  "googl",
  "btc",
  "eth",
] as const;

export const LEGACY_DEFAULT_MARKET_IDS = [
  "usdt",
  "wallgold",
  "gold",
  "bond30",
  "bond10",
  "bond2",
  "sp500",
  "nvda",
  "ant",
  "googl",
  "btc",
  "eth",
] as const;

export const DEFAULT_BOND_IDS = ["bond30", "bond10", "bond2"] as const;

export const ASSET_QUOTE_IDS = [
  "usdt",
  "wallgold",
  "gold",
  "btc",
  "eth",
  "nvda",
  "ant",
  "googl",
] as const;

export function catalogMap(items: MarketCatalogItem[]) {
  return Object.fromEntries(items.map((item) => [item.id, item])) as Record<
    string,
    MarketCatalogItem
  >;
}

export function marketLabel(
  item: Pick<MarketCatalogItem, "fa" | "en" | "category"> | undefined,
  locale: "fa" | "en",
  fallback = "",
) {
  if (!item) return fallback;
  const name = locale === "fa" ? item.fa : item.en;
  if (
    item.category !== "goldFunds" &&
    item.category !== "iranLeveraged" &&
    item.category !== "iranSilver" &&
    item.category !== "iranFixedIncome"
  ) return name;
  if (locale === "fa") {
    return name.startsWith("صندوق ") ? name : `صندوق ${name}`;
  }
  return /\bfund\b/i.test(name) ? name : `${name} fund`;
}

export function isIranListedCategory(category: MarketCategoryId | undefined) {
  return category === "iranStocks" ||
    category === "iranLeveraged" ||
    category === "goldFunds" ||
    category === "iranSilver" ||
    category === "iranFixedIncome";
}

export function marketKindBadge(
  item?: Pick<MarketCatalogItem, "category">,
  locale?: "fa" | "en",
) {
  void item;
  void locale;
  return null;
}

export function marketLabelById(
  items: Record<string, MarketCatalogItem>,
  id: string,
  locale: "fa" | "en",
) {
  return marketLabel(items[id], locale, id);
}

export function isMarketId(
  id: string,
  items: Record<string, MarketCatalogItem> | Set<string>,
) {
  return items instanceof Set ? items.has(id) : Boolean(items[id]);
}

export function normalizeMarketSearch(value: string) {
  return value
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function marketItemMatches(
  item: MarketCatalogItem,
  query: string,
  locale: "fa" | "en",
) {
  const needle = normalizeMarketSearch(query);
  if (!needle) return true;
  const haystack = normalizeMarketSearch(
    [item.fa, item.en, item.keywords ?? "", marketLabel(item, locale), item.id].join(" "),
  );
  return haystack.includes(needle);
}

export function marketDescriptionText(
  item: MarketCatalogItem | undefined,
  locale: "fa" | "en",
) {
  if (!item) return "";
  return locale === "fa" ? item.descriptionFa : item.descriptionEn;
}

export function marketDescriptionLines(
  item: MarketCatalogItem | undefined,
  locale: "fa" | "en",
) {
  return marketDescriptionText(item, locale)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}
