import type { Locale } from "@/model/constants";

export const MARKET_PAGES = {
  currency: { fa: "صرافی", en: "Exchange rates" },
  gold: { fa: "بازار طلا", en: "Gold market" },
  crypto: { fa: "کریپتو", en: "Crypto" },
  stocks: { fa: "سهام آمریکا", en: "US stocks" },
  iran: { fa: "بورس", en: "Iran stocks" },
} as const;

export type MarketPage = keyof typeof MARKET_PAGES;

export function goldSectionLabels(locale: Locale) {
  return locale === "fa"
    ? { online: "طلای آنلاین", domestic: "طلا و سکه", funds: "صندوق طلا" }
    : { online: "Online gold", domestic: "Gold and coins", funds: "Gold funds" };
}
