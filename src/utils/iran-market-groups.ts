import type { MarketCategoryId } from "@/model/market";

export const IRAN_MARKET_GROUPS = [
  { id: "stocks", category: "iranStocks", fa: "سهام", en: "Stocks" },
  { id: "gold", category: "goldFunds", fa: "صندوق‌های طلا", en: "Gold funds" },
  { id: "silver", category: "iranSilver", fa: "صندوق‌های نقره", en: "Silver funds" },
  { id: "leveraged", category: "iranLeveraged", fa: "صندوق‌های اهرمی", en: "Leveraged funds" },
  { id: "fixed", category: "iranFixedIncome", fa: "صندوق‌های درآمد ثابت", en: "Fixed-income funds" },
] as const;

export type IranMarketGroupId = (typeof IRAN_MARKET_GROUPS)[number]["id"];

export function iranMarketGroup(id: string | null | undefined) {
  return IRAN_MARKET_GROUPS.find((group) => group.id === id) ?? null;
}

export function iranMarketGroupByCategory(category: MarketCategoryId) {
  return IRAN_MARKET_GROUPS.find((group) => group.category === category) ?? null;
}
