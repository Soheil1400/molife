import type { MarketCategoryId, MarketCatalogItem, MarketCatalogResponse } from "@/model/market";
import { marketLabel, normalizeMarketSearch } from "@/utils/market-catalog";
import { DOMESTIC_GOLD_FINE_GRAMS } from "@/utils/gold-valuation";
import type { Locale } from "@/model/constants";

export const MARKET_PAGES = {
  currency: { fa: "صرافی", en: "Exchange rates" },
  gold: { fa: "بازار طلا و نقره", en: "Gold & silver market" },
  crypto: { fa: "کریپتو", en: "Crypto" },
  stocks: { fa: "سهام آمریکا", en: "US stocks" },
  iran: { fa: "بورس", en: "Iran stocks" },
} as const;

export type MarketPage = keyof typeof MARKET_PAGES;

export function goldSectionLabels(locale: Locale) {
  return locale === "fa"
    ? { online: "طلای آنلاین", domestic: "طلا و سکه", funds: "صندوق طلا", silver: "نقره آنلاین" }
    : { online: "Online gold", domestic: "Gold and coins", funds: "Gold funds", silver: "Online silver" };
}

export type PreciousMetal = "gold" | "silver";
export const PRECIOUS_METALS = {
  gold: { fa: "طلا", en: "Gold", href: "/markets/gold/gold", logo: "/brands/gold.svg" },
  silver: { fa: "نقره", en: "Silver", href: "/markets/gold/silver", logo: "/brands/silver.svg" },
} as const;

export function metalMarketTitle(metal: PreciousMetal, locale: Locale) {
  return locale === "fa" ? `بازار ${PRECIOUS_METALS[metal].fa}` : `${PRECIOUS_METALS[metal].en} market`;
}

export function preciousMetalSections(items: readonly MarketCatalogItem[], locale: Locale, metal?: PreciousMetal, search = "", policy?: Pick<MarketCatalogResponse, "categories" | "inactiveCategories" | "categoryOrderCustomized" | "itemOrderCustomized">) {
  const labels = goldSectionLabels(locale);
  const gold = [
    { id: "online-gold", title: labels.online, items: items.filter(item => item.category === "onlineGold") },
    { id: "domestic-gold", title: labels.domestic, items: policy?.itemOrderCustomized ? items.filter(item => Object.hasOwn(DOMESTIC_GOLD_FINE_GRAMS, item.id)) : Object.keys(DOMESTIC_GOLD_FINE_GRAMS).flatMap(id => items.filter(item => item.id === id)) },
    { id: "gold-funds", title: labels.funds, items: items.filter(item => item.category === "goldFunds") },
  ];
  const silver = [
    { id: "domestic-silver", title: locale === "fa" ? "نقره" : "Silver", items: items.filter(item => item.id === "silver999") },
    { id: "online-silver", title: labels.silver, items: items.filter(item => item.category === "onlineSilver") },
    { id: "silver-funds", title: locale === "fa" ? "صندوق‌های نقره" : "Silver funds", items: items.filter(item => item.category === "iranSilver") },
  ];
  const categoryBySection: Record<string, MarketCategoryId> = {
    "online-gold": "onlineGold", "domestic-gold": "domestic", "gold-funds": "goldFunds",
    "domestic-silver": "commodities", "online-silver": "onlineSilver", "silver-funds": "iranSilver",
  };
  const hidden = new Set(policy?.inactiveCategories?.map(item => item.id));
  const order = new Map(policy?.categories.map((item, index) => [item.id, index]));
  const sections = (metal === "gold" ? gold : metal === "silver" ? silver : [...gold, ...silver])
    .filter(section => !hidden.has(categoryBySection[section.id]));
  if (policy?.categoryOrderCustomized) {
    sections.sort((a, b) => (order.get(categoryBySection[a.id]) ?? 999) - (order.get(categoryBySection[b.id]) ?? 999));
  }
  const searchKey = (value: string) => normalizeMarketSearch(value).replace(/[\s\u200c]/g, "");
  const needle = searchKey(search);
  // The landing page does not load or render any symbol until a search is typed.
  if (!metal && !needle) return [];
  if (!needle) return sections;
  return sections.map(section => ({
    ...section,
    items: section.items.filter(item => [item.fa, item.en, item.id, item.keywords ?? "", marketLabel(item, locale), section.title]
      .some(value => searchKey(value).includes(needle))),
  })).filter(section => section.items.length > 0);
}

export function metalReferenceIds(metal: PreciousMetal): string[] {
  return metal === "gold" ? ["gold18", "gold", "fx_usd"] : ["silver999", "silver", "fx_usd"];
}
