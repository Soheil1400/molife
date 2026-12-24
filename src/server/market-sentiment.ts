import {
  MARKET_SENTIMENT_INTERVAL_MS,
  MARKET_SENTIMENT_SOURCE,
  type MarketSentiment,
} from "@/model/market-sentiment";

type DataFeed = {
  "@type"?: string;
  dataFeedElement?: {
    dateModified?: string;
    item?: { name?: string; value?: number };
  }[];
};

// The source publishes a JSON-LD DataFeed with distinct crypto and stock readings.
export function parseMarketSentiment(html: string): MarketSentiment | null {
  for (const [, json] of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    let entries: DataFeed[];
    try {
      const parsed = JSON.parse(json);
      entries = Array.isArray(parsed) ? parsed : parsed?.["@graph"] ?? [parsed];
    } catch {
      continue;
    }
    if (!Array.isArray(entries)) continue;

    const feed = entries.find((entry) => entry?.["@type"] === "DataFeed");
    if (!Array.isArray(feed?.dataFeedElement)) continue;
    const reading = feed.dataFeedElement.find((element) => element?.item?.name === "Crypto Fear and Greed Index");
    const score = reading?.item?.value;
    const timestamp = Date.parse(reading?.dateModified ?? "");
    if (typeof score === "number" && Number.isFinite(score) && score >= 0 && score <= 100 && Number.isFinite(timestamp)) {
      return { score, observedAt: new Date(timestamp).toISOString() };
    }
  }

  return null;
}

let cache: { data: MarketSentiment; fetchedAt: number } | undefined;
let pending: Promise<MarketSentiment> | undefined;

export function getMarketSentiment() {
  if (cache && Date.now() - cache.fetchedAt < MARKET_SENTIMENT_INTERVAL_MS) {
    return Promise.resolve(cache.data);
  }

  pending ??= fetch(MARKET_SENTIMENT_SOURCE, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: { Accept: "text/html" },
  }).then(async (response) => {
    if (!response.ok) throw new Error(`Market sentiment request failed: ${response.status}`);
    const data = parseMarketSentiment(await response.text());
    if (!data) throw new Error("Crypto market sentiment is unavailable");
    cache = { data, fetchedAt: Date.now() };
    return data;
  }).finally(() => {
    pending = undefined;
  });

  return pending;
}
