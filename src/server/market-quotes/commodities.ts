import { getTreasuryHistory } from "@/server/treasury-yields";
import { fetchJson, finiteOrNull } from "./shared";
import { yahooQuote } from "./stocks";
import type { QuoteInput } from "./types";

async function goldApiQuote(symbol: string): Promise<QuoteInput> {
  const data = await fetchJson(`https://api.gold-api.com/price/${symbol}`, false);
  const price = Number(data?.price);
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error(`No Gold API price for ${symbol}`);
  }
  const timestamp = typeof data?.updatedAt === "string" ? Date.parse(data.updatedAt) : NaN;
  return {
    price,
    changePercent: null,
    sourceUpdatedAt: Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null,
  };
}

export async function goldApiPrice(symbol: string) {
  return (await goldApiQuote(symbol)).price;
}

async function tradingViewQuote(ticker: string) {
  const response = await fetch("https://scanner.tradingview.com/global/scan", {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "User-Agent": "Mozilla/5.0 MoneyManager/1.0",
    },
    body: JSON.stringify({
      symbols: { tickers: [ticker] },
      columns: ["close", "change", "high", "low"],
    }),
  });
  if (!response.ok) throw new Error(`TradingView failed: ${response.status}`);
  const data = await response.json();
  const row = data?.data?.[0]?.d as Array<number | null> | undefined;
  const price = Number(row?.[0]);
  if (!Number.isFinite(price)) throw new Error(`No TradingView price for ${ticker}`);
  const change = row?.[1];
  return {
    price,
    changePercent: typeof change === "number" && Number.isFinite(change) ? change : null,
    high: finiteOrNull(row?.[2]),
    low: finiteOrNull(row?.[3]),
  };
}

const TREASURY_TICKERS: Record<string, string> = {
  bond2: "TVC:US02Y",
  bond10: "TVC:US10Y",
  bond30: "TVC:US30Y",
};

async function loadMarketSession(ticker: string): Promise<QuoteInput> {
  const quote = await tradingViewQuote(ticker);
  if (quote.price <= 0 || quote.changePercent == null || quote.high == null ||
      quote.low == null || quote.low > quote.price || quote.high < quote.price) {
    throw new Error(`Incomplete TradingView session for ${ticker}`);
  }
  // The scanner does not provide a verified timestamp for the quoted price.
  return { ...quote, sourceUpdatedAt: null };
}

export async function loadTreasuryYield(id: string): Promise<QuoteInput> {
  try {
    return await loadMarketSession(TREASURY_TICKERS[id]);
  } catch {
    const history = await getTreasuryHistory(id);
    const latest = history.at(-1);
    const previous = history.at(-2);
    if (!latest) throw new Error(`No Treasury yield for ${id}`);
    const changePercent = previous && previous.p !== 0
      ? ((latest.p - previous.p) / previous.p) * 100
      : null;
    return {
      price: latest.p,
      changePercent,
      sourceUpdatedAt: new Date(latest.t * 1000).toISOString().slice(0, 10),
    };
  }
}

export async function loadSpotMetalQuote(symbol: "XAU" | "XAG"): Promise<QuoteInput> {
  try {
    return await loadMarketSession(`OANDA:${symbol}USD`);
  } catch {
    return goldApiQuote(symbol);
  }
}

export async function loadCopperQuote() {
  try {
    return await loadMarketSession("COMEX:HG1!");
  } catch {
    return yahooQuote("HG=F", true, true);
  }
}

export async function loadOilQuote(id: "brent" | "wti"): Promise<QuoteInput> {
  const brent = id === "brent";
  try {
    return await yahooQuote(brent ? "BZ=F" : "CL=F", true, true);
  } catch {
    const quote = await tradingViewQuote(brent ? "NYMEX:BZ1!" : "NYMEX:CL1!");
    if (quote.price === 0) throw new Error(`No TradingView price for ${id}`);
    return { ...quote, sourceUpdatedAt: null };
  }
}
