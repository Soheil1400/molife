import type { IranTradingDetails, SilverPlatformQuote } from "@/model/market";

export type QuoteInput = {
  stale?: boolean;
  silverPlatform?: SilverPlatformQuote;
  price: number;
  changePercent: number | null;
  sourceUpdatedAt?: string | null;
  iranTrading?: IranTradingDetails;
  high?: number | null;
  low?: number | null;
};
