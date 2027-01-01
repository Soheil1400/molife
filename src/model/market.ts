export type MarketUnit = "toman" | "usd" | "percent" | "point";

export type MarketCategoryId =
  | "currency"
  | "crypto"
  | "stocks"
  | "commodities"
  | "goldFunds"
  | "onlineGold"
  | "onlineSilver"
  | "domestic"
  | "iranStocks"
  | "iranLeveraged"
  | "iranSilver"
  | "iranFixedIncome";

export type MarketCategory = {
  id: MarketCategoryId;
  fa: string;
  en: string;
};

export type MarketCatalogSeedItem = {
  id: string;
  category: MarketCategoryId;
  fa: string;
  en: string;
  unit: MarketUnit;
  logo: string;
  keywords?: string;
};

export type MarketCatalogItem = MarketCatalogSeedItem & {
  descriptionFa: string;
  descriptionEn: string;
};

export type MarketCatalogResponse = {
  categories: MarketCategory[];
  items: MarketCatalogItem[];
  inactiveItems?: MarketCatalogItem[];
  inactiveCategories?: MarketCategory[];
  categoryOrderCustomized?: boolean;
  itemOrderCustomized?: boolean;
};

// Exchange turnover is in toman; prices retain the actual last and closing values.
export type IranTradingDetails = {
  lastPrice: number | null;
  closingPrice: number | null;
  volume: number | null;
  value: number | null;
  pe: number | null;
};

export type SilverPlatformQuote = {
  buyPrice: number | null;
  sellPrice: number | null;
  buyCost: number | null;
  sellNet: number | null;
  tradeActive: boolean | null;
  noSource: boolean;
  boardOnly: boolean;
  purity: string | null;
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
  sourceUpdatedAt?: string | null;
  iranTrading?: IranTradingDetails;
  silverPlatform?: SilverPlatformQuote;
};

export type MarketHistoryPoint = { t: number; p: number };

export type MarketReturns = {
  id: string;
  month: number | null;
  quarter: number | null;
  half: number | null;
  year: number | null;
  history?: MarketHistoryPoint[];
  historySource?: string;
};
