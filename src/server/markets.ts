import { loadOnlineSilverQuotes } from "@/server/online-silver";
import { isOnlineSilver } from "@/utils/online-silver-platforms";
import { isTreasuryYield } from "@/server/treasury-yields";
import { QUOTE_MIN_REFRESH_MS, quoteTtlMs } from "@/utils/quote-ttl";
import { ASSET_QUOTE_IDS } from "@/utils/market-catalog";
import { getMarketCatalogMap } from "@/server/market-catalog";
import { TSETMC_INS_ID } from "@/server/tsetmc-iran";
import type { IranTradingDetails, MarketCatalogItem, MarketQuote, MarketUnit, SilverPlatformQuote } from "@/model/market";
import type { QuoteInput } from "./market-quotes/types";
import { mapPool } from "./market-quotes/shared";
import { CRYPTO_GECKO, CRYPTO_YAHOO, loadGeckoQuotes, loadUsdtQuote } from "./market-quotes/crypto";
import { GOLD_FUND_TICKERS, loadGoldFundQuotes } from "./market-quotes/iran";
import { ONLINE_GOLD_LOADERS, loadOnlineGoldQuotes } from "./market-quotes/online-gold";
import { YAHOO_SYMBOLS, SPARK_IDS, loadStockQuotes, yahooQuote } from "./market-quotes/stocks";
import { TGJU_KEYS, loadTgjuQuotes } from "./market-quotes/tgju";
import { goldApiPrice, loadCopperQuote, loadOilQuote, loadSpotMetalQuote, loadTreasuryYield } from "./market-quotes/commodities";

export type { MarketQuote, MarketUnit };
export { loadShakhesbanBoard, loadTsetmcMarketWatchRows, quoteFromShakhesban, quoteFromTsetmc } from "./market-quotes/iran";
export { getPremarket } from "./market-quotes/stocks";
export { valueAssetInToman } from "@/utils/asset-math";

type CacheEntry = {
  silverPlatform?: SilverPlatformQuote;
  price: number;
  changePercent: number | null;
  high: number | null;
  low: number | null;
  updatedAt: string;
  sourceUpdatedAt?: string | null;
  iranTrading?: IranTradingDetails;
};

const lastGood = new Map<string, CacheEntry>();

function tracksSourceDate(id: string) {
  return isOnlineSilver(id) || ["gold", "silver", "copper", "brent", "wti"].includes(id) || isTreasuryYield(id);
}

let quoteMeta = new Map<string, Pick<MarketCatalogItem, "unit" | "logo">>();

function metaFor(id: string) {
  return quoteMeta.get(id) ?? { unit: "toman" as const, logo: "" };
}

function remember(id: string, quote: QuoteInput) {
  const meta = metaFor(id);
  const updatedAt = new Date().toISOString();
  const { sourceUpdatedAt, iranTrading, silverPlatform } = quote;
  const high = quote.high ?? null;
  const low = quote.low ?? null;
  lastGood.set(id, {
    price: quote.price,
    changePercent: quote.changePercent,
    high,
    low,
    updatedAt,
    sourceUpdatedAt,
    iranTrading,
    silverPlatform,
  });
  return {
    id,
    price: quote.price,
    changePercent: quote.changePercent,
    high,
    low,
    unit: meta.unit,
    logo: meta.logo,
    stale: quote.stale ?? false,
    updatedAt,
    sourceUpdatedAt,
    iranTrading,
    silverPlatform,
  } satisfies MarketQuote;
}

function fallback(id: string): MarketQuote {
  const meta = metaFor(id);
  const cached = lastGood.get(id);
  return {
    id,
    price: cached?.price ?? 0,
    changePercent: cached?.changePercent ?? null,
    high: cached?.high ?? null,
    low: cached?.low ?? null,
    unit: meta.unit,
    logo: meta.logo,
    stale: true,
    sourceUpdatedAt: tracksSourceDate(id) ? cached?.sourceUpdatedAt ?? null : undefined,
    iranTrading: cached?.iranTrading,
    silverPlatform: cached?.silverPlatform,
    updatedAt: cached?.updatedAt ?? new Date().toISOString(),
  };
}

async function safeQuote(id: string, loader: () => Promise<QuoteInput>) {
  try {
    const quote = await loader();
    return remember(id, quote);
  } catch {
    return fallback(id);
  }
}

async function loadQuote(
  id: string,
  extras: {
    tgju: Record<string, QuoteInput>;
    goldFunds: Record<string, QuoteInput>;
    gecko: Record<string, QuoteInput>;
    stocks: Record<string, QuoteInput>;
    onlineGold: Record<string, QuoteInput>;
    onlineSilver: Record<string, QuoteInput>;
  },
): Promise<MarketQuote> {
  if (id === "usdt") return safeQuote(id, loadUsdtQuote);
  if (isOnlineSilver(id)) {
    return safeQuote(id, async () => {
      const quote = extras.onlineSilver[id];
      if (!quote) throw new Error(`No online silver price for ${id}`);
      return quote;
    });
  }
  if (ONLINE_GOLD_LOADERS[id]) {
    return safeQuote(id, async () => {
      const quote = extras.onlineGold[id];
      if (!quote) throw new Error(`No online gold price for ${id}`);
      return quote;
    });
  }
  if (id === "gold") return safeQuote(id, () => loadSpotMetalQuote("XAU"));
  if (id === "silver") return safeQuote(id, () => loadSpotMetalQuote("XAG"));
  if (id === "copper") return safeQuote(id, loadCopperQuote);
  if (id === "brent" || id === "wti") return safeQuote(id, () => loadOilQuote(id));
  if (isTreasuryYield(id)) return safeQuote(id, () => loadTreasuryYield(id));
  if (GOLD_FUND_TICKERS[id] || TSETMC_INS_ID[id]) {
    return safeQuote(id, async () => {
      const quote = extras.goldFunds[id];
      if (!quote) throw new Error(`No TSETMC price for ${id}`);
      return quote;
    });
  }
  if (CRYPTO_GECKO[id]) {
    return safeQuote(id, async () => {
      const gecko = extras.gecko[id];
      if (gecko) return gecko;
      const yahooSymbol = CRYPTO_YAHOO[id];
      if (yahooSymbol) {
        try {
          return await yahooQuote(yahooSymbol);
        } catch {
          undefined;
        }
      }
      if (id === "btc" || id === "eth") {
        const price = await goldApiPrice(id === "btc" ? "BTC" : "ETH");
        return { price, changePercent: null };
      }
      throw new Error(`No crypto price for ${id}`);
    });
  }
  if (TGJU_KEYS[id]) {
    return safeQuote(id, async () => {
      const quote = extras.tgju[id];
      if (!quote) throw new Error(`No TGJU price for ${id}`);
      return quote;
    });
  }
  if (extras.stocks[id]) {
    return remember(id, extras.stocks[id]);
  }
  const yahoo = YAHOO_SYMBOLS[id];
  if (yahoo) return safeQuote(id, () => yahooQuote(yahoo.symbol, yahoo.live));
  return fallback(id);
}

const inflightQuotes = new Map<string, Promise<MarketQuote[]>>();

const freshQuotes = new Map<string, { at: number; quote: MarketQuote }>();

async function loadMarketQuotes(ids: string[]): Promise<MarketQuote[]> {
  const needsTgju = ids.some((id) => TGJU_KEYS[id]);
  const iranIds = ids.filter((id) => GOLD_FUND_TICKERS[id] || TSETMC_INS_ID[id]);
  const cryptoIds = ids.filter((id) => CRYPTO_GECKO[id]);
  const stockIds = ids.filter((id) => SPARK_IDS.includes(id));
  const onlineGoldIds = ids.filter((id) => ONLINE_GOLD_LOADERS[id]);
  const [tgju, goldFunds, gecko, stocks, onlineGold, onlineSilver] = await Promise.all([
    needsTgju ? loadTgjuQuotes().catch(() => ({})) : Promise.resolve({}),
    iranIds.length > 0 ? loadGoldFundQuotes(iranIds).catch(() => ({})) : Promise.resolve({}),
    cryptoIds.length > 0 ? loadGeckoQuotes(cryptoIds).catch(() => ({})) : Promise.resolve({}),
    stockIds.length > 0 ? loadStockQuotes(stockIds).catch(() => ({})) : Promise.resolve({}),
    onlineGoldIds.length > 0
      ? loadOnlineGoldQuotes(onlineGoldIds)
      : Promise.resolve({} as Record<string, QuoteInput>),
    ids.some(isOnlineSilver) ? loadOnlineSilverQuotes().catch(() => ({})) : Promise.resolve({}),
  ]);
  return mapPool(ids, 6, (id) => loadQuote(id, { tgju, goldFunds, gecko, stocks, onlineGold, onlineSilver }));
}

export async function getMarketQuotes(
  ids?: string[],
  options?: { fresh?: boolean },
): Promise<MarketQuote[]> {
  const catalog = await getMarketCatalogMap();
  quoteMeta = new Map(
    Object.values(catalog).map((item) => [item.id, { unit: item.unit, logo: item.logo }]),
  );
  const requested = (ids ?? [...ASSET_QUOTE_IDS]).filter((id) => Boolean(catalog[id]));
  const unique = [...new Set(requested)];
  if (unique.length === 0) return [];
  const now = Date.now();
  const needed = unique.filter((id) => {
    const cached = freshQuotes.get(id);
    if (!cached) return true;
    const ttl = options?.fresh
      ? QUOTE_MIN_REFRESH_MS
      : quoteTtlMs(id, catalog[id]?.category, now);
    return now - cached.at >= ttl;
  });
  if (needed.length > 0) {
    const key = `${options?.fresh ? "fresh:" : ""}${needed.slice().sort().join(",")}`;
    const pending = inflightQuotes.get(key);
    const task =
      pending ??
      loadMarketQuotes(needed).finally(() => {
        inflightQuotes.delete(key);
      });
    if (!pending) inflightQuotes.set(key, task);
    const loaded = await task;
    const at = Date.now();
    for (const quote of loaded) {
      if (!quote.stale && (quote.price > 0 || isTreasuryYield(quote.id))) {
        freshQuotes.set(quote.id, { at, quote });
      } else if (quote.stale && (freshQuotes.get(quote.id)?.at ?? 0) <= now) {
        freshQuotes.delete(quote.id);
      }
    }
  }
  return unique.map((id) => freshQuotes.get(id)?.quote ?? fallback(id));
}

export function quoteMap(quotes: MarketQuote[]) {
  return Object.fromEntries(quotes.map((quote) => [quote.id, quote]));
}
