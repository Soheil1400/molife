import type { MarketQuote } from "@/model/market";

export type IranEquityGroup = {
  id: string;
  fa: string;
  en: string;
  marketCap: number;
  ids: string[];
};

export type IranEquities = {
  groups: IranEquityGroup[];
  quotes: MarketQuote[];
};

export type IranIndex = {
  value: number;
  changePercent: number | null;
  date: string;
};
