import { extractPremarket } from "@/utils/market-session";
import { fetchJson, finiteOrNull, mapPool } from "./shared";
import type { QuoteInput } from "./types";

export const YAHOO_SYMBOLS: Record<string, { symbol: string; live?: boolean }> = {
  sp500: { symbol: "^GSPC" },
  nasdaq: { symbol: "^IXIC" },
  aapl: { symbol: "AAPL" },
  googl: { symbol: "GOOGL" },
  nvda: { symbol: "NVDA" },
  msft: { symbol: "MSFT" },
  amzn: { symbol: "AMZN" },
  ant: { symbol: "ANT" },
  spcx: { symbol: "SPCX" },
  avgo: { symbol: "AVGO" },
  meta: { symbol: "META" },
  tsla: { symbol: "TSLA" },
  brkb: { symbol: "BRK-B" },
  lly: { symbol: "LLY" },
  wmt: { symbol: "WMT" },
  mu: { symbol: "MU" },
  amd: { symbol: "AMD" },
  jpm: { symbol: "JPM" },
  v: { symbol: "V" },
  xom: { symbol: "XOM" },
  jnj: { symbol: "JNJ" },
  ma: { symbol: "MA" },
  csco: { symbol: "CSCO" },
  abbv: { symbol: "ABBV" },
  pltr: { symbol: "PLTR" },
  cost: { symbol: "COST" },
  panw: { symbol: "PANW" },
  cvx: { symbol: "CVX" },
  pg: { symbol: "PG" },
  ko: { symbol: "KO" },
  orcl: { symbol: "ORCL" },
  ge: { symbol: "GE" },
  mrk: { symbol: "MRK" },
  hd: { symbol: "HD" },
  bac: { symbol: "BAC" },
  intc: { symbol: "INTC" },
  unh: { symbol: "UNH" },
  anet: { symbol: "ANET" },
  pm: { symbol: "PM" },
  rtx: { symbol: "RTX" },
  txn: { symbol: "TXN" },
  tmo: { symbol: "TMO" },
  cat: { symbol: "CAT" },
  ibm: { symbol: "IBM" },
  crwd: { symbol: "CRWD" },
  ms: { symbol: "MS" },
  nflx: { symbol: "NFLX" },
  amgn: { symbol: "AMGN" },
  amat: { symbol: "AMAT" },
  lrcx: { symbol: "LRCX" },
};

export async function yahooQuote(symbol: string, live = false, includeSourceTime = false) {
  const query = live ? "interval=1m&range=1d" : "interval=1d&range=5d";
  const data = await fetchJson(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?${query}`,
  );
  const result = data?.chart?.result?.[0];
  const meta = result?.meta;
  const closes = (result?.indicators?.quote?.[0]?.close ?? []) as Array<number | null>;
  const lastClose = [...closes].reverse().find((value) => Number.isFinite(value));
  const price = Number(live && !includeSourceTime ? (lastClose ?? meta?.regularMarketPrice) : meta?.regularMarketPrice);
  if (!Number.isFinite(price) || (includeSourceTime && meta?.regularMarketPrice == null)) {
    throw new Error(`No Yahoo price for ${symbol}`);
  }
  const previous = finiteOrNull(meta?.chartPreviousClose ?? meta?.previousClose);
  const change = finiteOrNull(meta?.regularMarketChangePercent);
  const sourceTime = finiteOrNull(meta?.regularMarketTime);
  return {
    price,
    changePercent: change ?? (includeSourceTime && previous != null && previous !== 0
      ? ((price - previous) / previous) * 100
      : null),
    ...(includeSourceTime && {
      sourceUpdatedAt: sourceTime && sourceTime > 0
        ? new Date(sourceTime * 1000).toISOString()
        : null,
    }),
    high: finiteOrNull(meta?.regularMarketDayHigh),
    low: finiteOrNull(meta?.regularMarketDayLow),
  };
}

const FINNHUB_SYMBOLS: Record<string, string> = {
  aapl: "AAPL",
  googl: "GOOGL",
  nvda: "NVDA",
  msft: "MSFT",
  amzn: "AMZN",
  ant: "ANT",
  spcx: "SPCX",
  avgo: "AVGO",
  meta: "META",
  tsla: "TSLA",
  brkb: "BRK.B",
  lly: "LLY",
  wmt: "WMT",
  mu: "MU",
  amd: "AMD",
  jpm: "JPM",
  v: "V",
  xom: "XOM",
  jnj: "JNJ",
  ma: "MA",
  csco: "CSCO",
  abbv: "ABBV",
  pltr: "PLTR",
  cost: "COST",
  panw: "PANW",
  cvx: "CVX",
  pg: "PG",
  ko: "KO",
  orcl: "ORCL",
  ge: "GE",
  mrk: "MRK",
  hd: "HD",
  bac: "BAC",
  intc: "INTC",
  unh: "UNH",
  anet: "ANET",
  pm: "PM",
  rtx: "RTX",
  txn: "TXN",
  tmo: "TMO",
  cat: "CAT",
  ibm: "IBM",
  crwd: "CRWD",
  ms: "MS",
  nflx: "NFLX",
  amgn: "AMGN",
  amat: "AMAT",
  lrcx: "LRCX",
};

export const SPARK_IDS = Object.keys(YAHOO_SYMBOLS);

async function yahooSparkQuotes(symbols: string[]) {
  if (symbols.length === 0) return {};
  const mapped: Record<string, QuoteInput> = {};
  for (let index = 0; index < symbols.length; index += 20) {
    const chunk = symbols.slice(index, index + 20);
    const data = await fetchJson(
      `https://query1.finance.yahoo.com/v7/finance/spark?symbols=${encodeURIComponent(chunk.join(","))}&range=1d&interval=5m`,
      false,
    );
    for (const item of data?.spark?.result ?? []) {
      const symbol = String(item?.symbol ?? "");
      const meta = item?.response?.[0]?.meta;
      const price = Number(meta?.regularMarketPrice);
      if (!symbol || !Number.isFinite(price)) continue;
      const change = Number(meta?.regularMarketChangePercent);
      mapped[symbol] = {
        price,
        changePercent: Number.isFinite(change) ? change : null,
        high: finiteOrNull(meta?.regularMarketDayHigh),
        low: finiteOrNull(meta?.regularMarketDayLow),
      };
    }
  }
  return mapped;
}

async function finnhubQuote(symbol: string, token: string) {
  const data = await fetchJson(
    `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}`,
    false,
    { "X-Finnhub-Token": token },
  );
  const price = Number(data?.c);
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error(`No Finnhub price for ${symbol}`);
  }
  const change = Number(data?.dp);
  return {
    price,
    changePercent: Number.isFinite(change) ? change : null,
    high: finiteOrNull(data?.h),
    low: finiteOrNull(data?.l),
  };
}

export async function loadStockQuotes(ids: string[]) {
  const mapped: Record<string, QuoteInput> = {};
  const token = process.env.FINNHUB_API_KEY?.trim();
  if (token) {
    await mapPool(
      ids.filter((id) => FINNHUB_SYMBOLS[id]),
      4,
      async (id) => {
        try {
          mapped[id] = await finnhubQuote(FINNHUB_SYMBOLS[id], token);
        } catch {
          undefined;
        }
      },
    );
  }
  const missing = ids.filter((id) => !mapped[id] && YAHOO_SYMBOLS[id]);
  if (missing.length === 0) return mapped;
  const spark = await yahooSparkQuotes(
    missing.map((id) => YAHOO_SYMBOLS[id].symbol),
  ).catch(() => ({} as Record<string, QuoteInput>));
  for (const id of missing) {
    const quote = spark[YAHOO_SYMBOLS[id].symbol];
    if (quote) mapped[id] = quote;
  }
  return mapped;
}

export async function getPremarket(id: string) {
  const source = YAHOO_SYMBOLS[id];
  if (!source || source.symbol.startsWith("^")) return null;
  const data = await fetchJson(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(source.symbol)}?interval=1m&range=1d&includePrePost=true`);
  return extractPremarket(data?.chart?.result?.[0]);
}
