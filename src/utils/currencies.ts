import type { MarketCatalogSeedItem } from "@/model/market";

// TGJU's free-market rates are denominated in rial. JPY is quoted per 100 yen.
export const CURRENCIES = [
  ["usd", "price_dollar_rl", "us", "دلار آمریکا", "US dollar", 1],
  ["eur", "price_eur", "eu", "یورو", "Euro", 1],
  ["aed", "price_aed", "ae", "درهم امارات", "UAE dirham", 1],
  ["gbp", "price_gbp", "gb", "پوند انگلیس", "British pound", 1],
  ["try", "price_try", "tr", "لیر ترکیه", "Turkish lira", 1],
  ["chf", "price_chf", "ch", "فرانک سوئیس", "Swiss franc", 1],
  ["cny", "price_cny", "cn", "یوان چین", "Chinese yuan", 1],
  ["jpy", "price_jpy", "jp", "ین ژاپن", "Japanese yen", 100],
  ["krw", "price_krw", "kr", "وون کره جنوبی", "South Korean won", 1],
  ["cad", "price_cad", "ca", "دلار کانادا", "Canadian dollar", 1],
  ["aud", "price_aud", "au", "دلار استرالیا", "Australian dollar", 1],
  ["nzd", "price_nzd", "nz", "دلار نیوزیلند", "New Zealand dollar", 1],
] as const;

export const CURRENCY_CATALOG: MarketCatalogSeedItem[] = CURRENCIES.map(([code, , flag, fa, en]) => ({
  id: `fx_${code}`, category: "currency", fa, en, unit: "toman",
  logo: `/brands/flags/${flag}.svg`, keywords: code.toUpperCase(),
}));

const byId = new Map<string, (typeof CURRENCIES)[number]>(CURRENCIES.map((row) => [`fx_${row[0]}`, row]));
export function currencyQuoteDivisor(id: string) { return 10 * (byId.get(id)?.[5] ?? 1); }
export function currencyCode(id: string) { return byId.get(id)?.[0].toUpperCase(); }
