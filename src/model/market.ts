export type MarketUnit = "toman" | "usd" | "percent" | "point";

export type MarketCategoryId =
  | "crypto"
  | "stocks"
  | "commodities"
  | "goldFunds"
  | "onlineGold"
  | "domestic"
  | "iranStocks"
  | "iranLeveraged";

export type MarketCatalogItem = {
  id: string;
  category: MarketCategoryId;
  fa: string;
  en: string;
  unit: MarketUnit;
  logo: string;
  keywords?: string;
};

export type MarketQuote = {
  id: string;
  price: number;
  changePercent: number | null;
  high: number | null;
  low: number | null;
  unit: MarketUnit;
  logo: string;
  stale: boolean;
  updatedAt: string;
};

export type MarketReturns = {
  id: string;
  month: number | null;
  quarter: number | null;
  half: number | null;
  year: number | null;
};
