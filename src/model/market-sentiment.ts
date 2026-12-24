export const MARKET_SENTIMENT_SOURCE = "https://cfgi.io/";
export const MARKET_SENTIMENT_INTERVAL_MS = 60 * 60 * 1000;

export type MarketSentiment = {
  score: number;
  observedAt: string;
};
