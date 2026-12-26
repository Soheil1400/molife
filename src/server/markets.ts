import { getTreasuryHistory, isTreasuryYield } from "@/server/treasury-yields";
import { extractPremarket } from "@/utils/market-session";
import { QUOTE_MIN_REFRESH_MS, quoteTtlMs } from "@/utils/quote-ttl";
import { CURRENCIES, currencyQuoteDivisor } from "@/utils/currencies";
import { ASSET_QUOTE_IDS } from "@/utils/market-catalog";
import { getMarketCatalogMap } from "@/server/market-catalog";
import { TSETMC_INS_ID } from "@/server/tsetmc-iran";
import { shakhesbanTradingDetails, tsetmcTradingDetails } from "@/utils/iran-trading";
import type { IranTradingDetails, MarketCatalogItem, MarketQuote, MarketUnit } from "@/model/market";

export type { MarketQuote, MarketUnit };

type QuoteInput = {
  price: number;
  changePercent: number | null;
  sourceUpdatedAt?: string | null;
  iranTrading?: IranTradingDetails;
  high?: number | null;
  low?: number | null;
};

type CacheEntry = {
  price: number;
  changePercent: number | null;
  high: number | null;
  low: number | null;
  updatedAt: string;
  sourceUpdatedAt?: string | null;
  iranTrading?: IranTradingDetails;
};

const CRYPTO_GECKO: Record<string, string> = {
  btc: "bitcoin",
  eth: "ethereum",
  crypto_usdt: "tether",
  usdc: "usd-coin",
  bnb: "binancecoin",
  xrp: "ripple",
  sol: "solana",
  trx: "tron",
  hype: "hyperliquid",
  zec: "zcash",
  leo: "leo-token",
  doge: "dogecoin",
  usds: "usds",
  xmr: "monero",
  link: "chainlink",
  ada: "cardano",
  usde: "ethena-usde",
  dai: "dai",
  xlm: "stellar",
  bch: "bitcoin-cash",
  wbt: "whitebit",
  cc: "canton-network",
  ltc: "litecoin",
  rlusd: "ripple-usd",
  xaut: "tether-gold",
  near: "near",
  usdg: "global-dollar",
  uni: "uniswap",
  avax: "avalanche-2",
  pyusd: "paypal-usd",
  sui: "sui",
  gram: "the-open-network",
  hbar: "hedera-hashgraph",
  usd1: "usd1-wlfi",
  tao: "bittensor",
  shib: "shiba-inu",
  cro: "crypto-com-chain",
  qnt: "quant-network",
  okb: "okb",
  pepe: "pepe",
  ena: "ethena",
  paxg: "pax-gold",
  usdd: "usdd",
  vvv: "venice-token",
  aave: "aave",
  jst: "just",
  meme: "memecore",
  rain: "rain",
  htx: "htx-dao",
  morpho: "morpho",
};

const CRYPTO_YAHOO: Record<string, string> = {
  btc: "BTC-USD",
  eth: "ETH-USD",
  crypto_usdt: "USDT-USD",
  usdc: "USDC-USD",
  bnb: "BNB-USD",
  xrp: "XRP-USD",
  sol: "SOL-USD",
  trx: "TRX-USD",
  hype: "HYPE32196-USD",
  zec: "ZEC-USD",
  leo: "LEO-USD",
  doge: "DOGE-USD",
  usds: "USDS33039-USD",
  xmr: "XMR-USD",
  link: "LINK-USD",
  ada: "ADA-USD",
  usde: "USDE29470-USD",
  dai: "DAI-USD",
  xlm: "XLM-USD",
  bch: "BCH-USD",
  wbt: "WBT-USD",
  ltc: "LTC-USD",
  rlusd: "RLUSD-USD",
  xaut: "XAUT-USD",
  near: "NEAR-USD",
  uni: "UNI7083-USD",
  avax: "AVAX-USD",
  pyusd: "PYUSD-USD",
  sui: "SUI20947-USD",
  gram: "GRAM-USD",
  hbar: "HBAR-USD",
  tao: "TAO22974-USD",
  shib: "SHIB-USD",
  cro: "CRO-USD",
  qnt: "QNT-USD",
  okb: "OKB-USD",
  pepe: "PEPE24478-USD",
  ena: "ENA-USD",
  paxg: "PAXG-USD",
  usdd: "USDD-USD",
  aave: "AAVE-USD",
  jst: "JST-USD",
};

const YAHOO_SYMBOLS: Record<string, { symbol: string; live?: boolean }> = {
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

const TGJU_KEYS: Record<string, string> = {
  ...Object.fromEntries(CURRENCIES.map(([code, key]) => [`fx_${code}`, key])),
  quarter: "rob",
  half: "nim",
  emami: "sekee",
  bahar: "sekeb",
  mesghal: "mesghal",
  gold18: "geram18",
  gold24: "geram24",
};

const GOLD_FUND_TICKERS: Record<string, string> = {
  gf_ayar: "عیار",
  gf_tala: "طلا",
  gf_kahroba: "کهربا",
  gf_mesghal: "مثقال",
  gf_ganj: "گنج",
  gf_gohar: "گوهر",
  gf_zarvan: "زروان",
  gf_javaher: "جواهر",
  gf_tabesh: "تابش",
  gf_raztoranj: "رز ترنج",
  gf_zar: "زر",
  gf_atash: "آتش",
  gf_derakhshan: "درخشان",
  gf_riton: "ریتون",
  gf_altun: "آلتون",
  gf_nab: "ناب",
  gf_zarfam: "زرفام",
  gf_jamtala: "جام طلا",
  gf_zomorod: "زمرد",
  gf_emerald: "امرالد",
  gf_nafis: "نفیس",
  gf_golda: "گلدا",
  gf_lian: "لیان",
  gf_zargar: "زرگر",
  gf_ghirat: "قیراط",
  gf_goldis: "گلدیس",
  gf_miras: "میراث",
  gf_rozgold: "رزگلد",
  gf_neginfars: "نگین فارس",
  gf_hira: "هیرا",
  gf_dorna: "درنا",
  gf_hamyan: "همیان",
  gf_mehrgold: "مهرگلد",
  gf_dafineh: "دفینه",
  gf_gholakgold: "قلک گلد",
  gf_taj: "تاج",
  gf_zariran: "زریران",
  gf_medal: "مدال",
};

const TSETMC_MARKET_WATCH =
  "https://cdn.tsetmc.com/api/ClosingPrice/GetMarketWatch?market=0&industrialGroup=&paperTypes%5B0%5D=1&paperTypes%5B1%5D=2&paperTypes%5B2%5D=3&paperTypes%5B3%5D=4&paperTypes%5B4%5D=5&paperTypes%5B5%5D=6&paperTypes%5B6%5D=7&paperTypes%5B7%5D=8&paperTypes%5B8%5D=9&showTraded=false&withBestLimits=false&hEven=0&RefID=0";

function finiteOrNull(value: unknown) {
  const number = Number(value);
  return Number.isFinite(number) && number !== 0 ? number : null;
}

function parseLooseNumber(value: unknown) {
  const number = Number(String(value ?? "").replace(/,/g, ""));
  return Number.isFinite(number) ? number : null;
}

function normalizeFa(value: unknown) {
  return String(value ?? "")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();
}

function rialToToman(value: unknown) {
  const rial = Number(value);
  return Number.isFinite(rial) && rial > 0 ? rial / 10 : null;
}

const lastGood = new Map<string, CacheEntry>();

function withCacheBust(url: string) {
  const parsed = new URL(url);
  parsed.searchParams.set("_", `${Date.now()}-${Math.random().toString(36).slice(2)}`);
  return parsed.toString();
}

const CHROME_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const TSETMC_TIMEOUT_MS = 6500;
const TSETMC_DOWN_TTL_MS = 5 * 60 * 1000;
const SHAKHESBAN_BOARD_LIMIT = 300;

async function fetchJson(
  url: string,
  bustQuery = true,
  extraHeaders?: Record<string, string>,
  timeoutMs = 8000,
) {
  const response = await fetch(bustQuery ? withCacheBust(url) : url, {
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      Accept: "application/json",
      "Cache-Control": "no-cache",
      Pragma: "no-cache",
      "User-Agent": "Mozilla/5.0 MoneyManager/1.0",
      "X-Request-Time": `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      ...extraHeaders,
    },
  });
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

const platformCookies = new Map<string, string[]>();

function rememberCookies(host: string, headers: Headers) {
  const incoming =
    typeof headers.getSetCookie === "function" ? headers.getSetCookie() : [];
  if (incoming.length === 0) return;
  const current = [...(platformCookies.get(host) ?? [])];
  for (const item of incoming) {
    const pair = item.split(";")[0];
    const name = pair.split("=")[0];
    const index = current.findIndex((cookie) => cookie.startsWith(`${name}=`));
    if (index >= 0) current[index] = pair;
    else current.push(pair);
  }
  platformCookies.set(host, current);
}

async function fetchPlatform(
  url: string,
  options?: { text?: boolean; headers?: Record<string, string> },
) {
  let current = url;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const host = new URL(current).host;
    const cookies = platformCookies.get(host) ?? [];
    const response = await fetch(current, {
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(10000),
      headers: {
        Accept: options?.text ? "text/html,*/*" : "application/json",
        "Accept-Language": "fa-IR,fa;q=0.9,en;q=0.8",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        ...(cookies.length > 0 ? { Cookie: cookies.join("; ") } : {}),
        ...options?.headers,
      },
    });
    rememberCookies(host, response.headers);
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) throw new Error(`Redirect without location: ${response.status}`);
      current = new URL(location, current).toString();
      continue;
    }
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }
    return options?.text ? response.text() : response.json();
  }
  throw new Error(`Too many redirects for ${url}`);
}

function tomanPrice(value: unknown) {
  const price = Number(String(value ?? "").replace(/,/g, ""));
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error("No toman gold price");
  }
  return price;
}

function rangeFromValues(values: unknown[], scale = 1) {
  const nums = values
    .map((value) => Number(value) * scale)
    .filter((value) => Number.isFinite(value) && value > 0);
  if (nums.length === 0) return { high: null, low: null };
  return { high: Math.max(...nums), low: Math.min(...nums) };
}

function roundedOrNull(value: unknown) {
  const number = finiteOrNull(value);
  return number == null ? null : Math.round(number);
}

async function yahooQuote(symbol: string, live = false, includeSourceTime = false) {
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

const QUOTE_TTL_MS = 45_000;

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

const SPARK_IDS = Object.keys(YAHOO_SYMBOLS);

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

async function loadStockQuotes(ids: string[]) {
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

async function goldApiPrice(symbol: string) {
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

let tabdealMetaCache: {
  change: number | null;
  high: number | null;
  low: number | null;
  at: number;
} | null = null;

async function tabdealUsdtMeta() {
  if (tabdealMetaCache && Date.now() - tabdealMetaCache.at < 20000) {
    return tabdealMetaCache;
  }
  const markets = await fetchJson("https://api.tabdeal.org/r/plots/market_information/");
  const market = (Array.isArray(markets) ? markets : []).find(
    (item: { symbol?: string }) => item.symbol === "USDT_IRT",
  );
  const price = Number(market?.price);
  const open = Number(market?.open);
  const change =
    Number.isFinite(price) && Number.isFinite(open) && open !== 0
      ? ((price - open) / open) * 100
      : null;
  tabdealMetaCache = {
    change,
    high: finiteOrNull(market?.high),
    low: finiteOrNull(market?.low),
    at: Date.now(),
  };
  return tabdealMetaCache;
}

async function loadUsdtQuote() {
  try {
    const [trades, meta] = await Promise.all([
      fetchJson("https://api1.tabdeal.org/r/api/v1/trades?symbol=USDTIRT&limit=1"),
      tabdealUsdtMeta().catch(() => null),
    ]);
    const price = Number(trades?.[0]?.price);
    if (!Number.isFinite(price) || price <= 0) throw new Error("No Tabdeal USDT price");
    return {
      price,
      changePercent: meta?.change ?? null,
      high: meta?.high ?? null,
      low: meta?.low ?? null,
    };
  } catch {
    try {
      const [trades, markets] = await Promise.all([
        fetchJson("https://api.wallex.ir/v1/trades?symbol=USDTTMN"),
        fetchJson("https://api.wallex.ir/v1/markets"),
      ]);
      const tradePrice = Number(trades?.result?.latestTrades?.[0]?.price);
      const stats = markets?.result?.symbols?.USDTTMN?.stats;
      const price = Number.isFinite(tradePrice) ? tradePrice : Number(stats?.lastPrice);
      if (!Number.isFinite(price)) throw new Error("No USDT price");
      const change = Number(stats?.["24h_ch"] ?? stats?.change24h);
      return {
        price,
        changePercent: Number.isFinite(change) ? change : null,
        high: finiteOrNull(stats?.["24h_highPrice"]),
        low: finiteOrNull(stats?.["24h_lowPrice"]),
      };
    } catch {
      const data = await fetchJson("https://api.bitpin.ir/v1/mkt/markets/");
      const market = (data?.results ?? []).find(
        (item: { code?: string }) => item.code === "USDT_IRT",
      );
      const price = Number(market?.price ?? market?.price_info?.price);
      if (!Number.isFinite(price) || price <= 0) throw new Error("No USDT fallback price");
      const change = Number(market?.price_info?.change);
      return { price, changePercent: Number.isFinite(change) ? change : null };
    }
  }
}

async function loadWallgoldQuote() {
  const data = await fetchJson("https://api.wallgold.ir/api/v1/markets");
  const market = (data?.result ?? []).find(
    (item: { symbol?: string }) => item.symbol === "GLD_18C_750TMN",
  );
  const price = Number(market?.marketCap?.lastPrice);
  if (!Number.isFinite(price)) throw new Error("No WallGold price");
  const change = Number(market?.marketCap?.["24hChangePrice"]);
  return {
    price,
    changePercent: Number.isFinite(change) ? change : null,
    high: finiteOrNull(market?.marketCap?.["24hHighPrice"]),
    low: finiteOrNull(market?.marketCap?.["24hLowPrice"]),
  };
}

async function loadDaricQuote() {
  const headers = {
    Origin: "https://market.daric.gold",
    Referer: "https://market.daric.gold/",
  };
  const [data, pairs] = await Promise.all([
    fetchPlatform("https://apisc.daric.gold/loan/api/v1/User/Collateral/GetGoldlPrice", {
      headers: {
        Origin: "https://daric.gold",
        Referer: "https://daric.gold/",
      },
    }),
    fetchPlatform("https://apie.daric.gold/public/general/PairList", { headers }).catch(
      () => null,
    ),
  ]);
  const gold = (Array.isArray(pairs) ? pairs : []).find(
    (item: { destinationCoinSymbol?: string }) => item.destinationCoinSymbol === "GOLD18",
  );
  return {
    price: tomanPrice(data?.Data?.BestSellPrice),
    changePercent: null,
    high: finiteOrNull(gold?.highestRecentOrder),
    low: finiteOrNull(gold?.lowestRecentOrder),
  };
}

async function loadMelligoldQuote() {
  const headers = { Referer: "https://melligold.com/" };
  const [data, chart] = await Promise.all([
    fetchPlatform(
      "https://melligold.com/api/v1/exchange/buy-sell-price/?symbol=XAU18&format=json",
      { headers },
    ),
    fetchPlatform("https://melligold.com/api/v1/exchange/price-chart/?symbol=XAU18", {
      headers,
    }).catch(() => null),
  ]);
  const points = (chart?.data?.Chart_data?.chart_data ?? []) as Array<[unknown, unknown]>;
  const lastTs = Number(points.at(-1)?.[0]);
  const dayPrices = Number.isFinite(lastTs)
    ? points.filter((point) => Number(point[0]) >= lastTs - 86_400).map((point) => point[1])
    : points.map((point) => point[1]);
  return {
    price: tomanPrice(data?.data?.price_buy),
    changePercent: null,
    ...rangeFromValues(dayPrices),
  };
}

async function loadMilliQuote() {
  const [data, widget] = await Promise.all([
    fetchPlatform("https://milli.gold/api/v1/public/milli-price/external"),
    fetchPlatform("https://milli.gold/api/v1/public/milli-price/widget").catch(() => null),
  ]);
  const rialPerMg = tomanPrice(data?.data?.price18);
  const daily = (widget?.data?.prices?.DAILY ?? []) as Array<{ value?: unknown }>;
  return {
    price: rialPerMg * 100,
    changePercent: null,
    ...rangeFromValues(
      daily.map((point) => point.value),
      100,
    ),
  };
}

async function loadDigikalaQuote() {
  const data = await fetchPlatform("https://api.digikala.com/v1/super-app/price-chart/gold18/", {
    headers: {
      Origin: "https://www.digikala.com",
      Referer: "https://www.digikala.com/",
      "x-web-client": "desktop",
      "x-web-client-id": "web",
    },
  });
  const change = Number(data?.data?.chart?.change?.percentage);
  const signed =
    Number.isFinite(change) && data?.data?.chart?.change?.is_negative
      ? -Math.abs(change)
      : Number.isFinite(change)
        ? change
        : null;
  return {
    price: tomanPrice(data?.data?.last_price),
    changePercent: signed,
    high: finiteOrNull(data?.data?.chart?.max),
    low: finiteOrNull(data?.data?.chart?.min),
  };
}

async function loadZarpinQuote() {
  const rows = await fetchPlatform("https://api-khazaneh.zarpin.com/v1/prc/prices/", {
    headers: {
      Origin: "https://zarpin.com",
      Referer: "https://zarpin.com/",
    },
  });
  const market = (Array.isArray(rows) ? rows : []).find(
    (item: { code?: string }) => item.code === "GOLD_IRT",
  );
  const change = Number(market?.price_change_24h);
  return {
    price: tomanPrice(market?.price),
    changePercent: Number.isFinite(change) ? change : null,
    high: finiteOrNull(market?.max_24h_price),
    low: finiteOrNull(market?.min_24h_price),
  };
}

async function loadTalaseaQuote() {
  const headers = {
    Origin: "https://talasea.ir",
    Referer: "https://talasea.ir/",
  };
  const [data, history] = await Promise.all([
    fetchPlatform("https://api.talasea.ir/api/market/getGoldPrice", { headers }),
    fetchPlatform("https://api.talasea.ir/api/market/getGoldPriceHistory?period=day", {
      headers,
    }).catch(() => null),
  ]);
  const raw = tomanPrice(data?.price);
  const change = Number(data?.change24h);
  const scale = raw < 1_000_000 ? 1000 : 1;
  const dayPrices = (Array.isArray(history) ? history : []).map(
    (item: { price?: unknown }) => item.price,
  );
  return {
    price: raw * scale,
    changePercent: Number.isFinite(change) ? change : null,
    ...rangeFromValues(dayPrices, scale),
  };
}

async function loadTabdealGoldQuote() {
  const headers = {
    Origin: "https://tabdeal.org",
    Referer: "https://tabdeal.org/digital-gold",
  };
  const [data, stats] = await Promise.all([
    fetchPlatform(
      "https://api-web.tabdeal.org/swap/valuable-metal-prices/?from_currency=IRT&to_currency=GOLD",
      { headers },
    ),
    fetchPlatform("https://api-web.tabdeal.org/plots/currencies/dynamic-info/", { headers }).catch(
      () => null,
    ),
  ]);
  const gold = stats?.currencies?.GOLD?.IRT;
  const price = tomanPrice(data?.price_inverse);
  const high = roundedOrNull(gold?.high_24);
  const low = roundedOrNull(gold?.low_24);
  return {
    price,
    changePercent: null,
    high: high == null ? null : Math.max(high, price),
    low: low == null ? null : Math.min(low, price),
  };
}

const ONLINE_GOLD_LOADERS: Record<string, () => Promise<QuoteInput>> = {
  wallgold: loadWallgoldQuote,
  daric: loadDaricQuote,
  melligold: loadMelligoldQuote,
  milli: loadMilliQuote,
  digikala: loadDigikalaQuote,
  zarpin: loadZarpinQuote,
  talasea: loadTalaseaQuote,
  tabdeal: loadTabdealGoldQuote,
};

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

async function loadTreasuryYield(id: string): Promise<QuoteInput> {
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

async function loadSpotMetalQuote(symbol: "XAU" | "XAG"): Promise<QuoteInput> {
  try {
    return await loadMarketSession(`OANDA:${symbol}USD`);
  } catch {
    return goldApiQuote(symbol);
  }
}

async function loadCopperQuote() {
  try {
    return await loadMarketSession("COMEX:HG1!");
  } catch {
    return yahooQuote("HG=F", true, true);
  }
}

async function loadOilQuote(id: "brent" | "wti"): Promise<QuoteInput> {
  const brent = id === "brent";
  try {
    return await yahooQuote(brent ? "BZ=F" : "CL=F", true, true);
  } catch {
    const quote = await tradingViewQuote(brent ? "NYMEX:BZ1!" : "NYMEX:CL1!");
    if (quote.price === 0) throw new Error(`No TradingView price for ${id}`);
    return { ...quote, sourceUpdatedAt: null };
  }
}

function tracksSourceDate(id: string) {
  return ["gold", "silver", "copper", "brent", "wti"].includes(id) || isTreasuryYield(id);
}

let geckoCache: { at: number; data: Record<string, QuoteInput> } | null = null;

async function loadGeckoQuotes(ids: string[]) {
  if (geckoCache && Date.now() - geckoCache.at < QUOTE_TTL_MS) {
    const missing = ids.filter((id) => !geckoCache?.data[id]);
    if (missing.length === 0) return geckoCache.data;
  }
  const geckoIds = Object.values(CRYPTO_GECKO);
  if (geckoIds.length === 0) return {};
  const data = await fetchJson(
    `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${geckoIds.join(",")}&price_change_percentage=24h&per_page=250`,
    false,
  );
  const byGecko = new Map(
    (Array.isArray(data) ? data : []).map((item: { id?: string }) => [item.id, item]),
  );
  const mapped: Record<string, QuoteInput> = { ...(geckoCache?.data ?? {}) };
  for (const id of Object.keys(CRYPTO_GECKO)) {
    const row = byGecko.get(CRYPTO_GECKO[id]) as
      | {
          current_price?: number;
          price_change_percentage_24h?: number;
          high_24h?: number;
          low_24h?: number;
        }
      | undefined;
    const price = Number(row?.current_price);
    if (!Number.isFinite(price)) continue;
    const change = Number(row?.price_change_percentage_24h);
    mapped[id] = {
      price,
      changePercent: Number.isFinite(change) ? change : null,
      high: finiteOrNull(row?.high_24h),
      low: finiteOrNull(row?.low_24h),
    };
  }
  geckoCache = { at: Date.now(), data: mapped };
  return mapped;
}

let tgjuCache: { at: number; data: Record<string, QuoteInput> } | null = null;

async function loadTgjuQuotes() {
  if (tgjuCache && Date.now() - tgjuCache.at < QUOTE_TTL_MS) return tgjuCache.data;
  const payload = await fetchJson("https://call.tgju.org/ajax.json", false);
  const current = payload?.current ?? {};
  const mapped: Record<string, QuoteInput> = {};
  for (const [id, key] of Object.entries(TGJU_KEYS)) {
    const row = current[key];
    const rial = parseLooseNumber(row?.p);
    if (rial == null || rial <= 0) continue;
    const changeAbs = Number(row?.dp);
    const change =
      Number.isFinite(changeAbs) && changeAbs !== 0
        ? row?.dt === "low"
          ? -Math.abs(changeAbs)
          : Math.abs(changeAbs)
        : Number.isFinite(changeAbs)
          ? changeAbs
          : null;
    const high = parseLooseNumber(row?.h);
    const low = parseLooseNumber(row?.l);
    mapped[id] = {
      price: rial / currencyQuoteDivisor(id),
      changePercent: change,
      high: high != null && high > 0 ? high / currencyQuoteDivisor(id) : null,
      low: low != null && low > 0 ? low / currencyQuoteDivisor(id) : null,
    };
  }
  tgjuCache = { at: Date.now(), data: mapped };
  return mapped;
}

let goldFundCache: { at: number; data: Record<string, QuoteInput> } | null = null;
let tsetmcDownUntil = 0;

async function iranTickersById() {
  const catalog = await getMarketCatalogMap();
  const tickers: Record<string, string> = { ...GOLD_FUND_TICKERS };
  for (const item of Object.values(catalog)) {
    if (
      item.category === "goldFunds" ||
      item.category === "iranStocks" ||
      item.category === "iranLeveraged" ||
      item.category === "iranSilver" ||
      item.category === "iranFixedIncome"
    ) {
      tickers[item.id] = normalizeFa(item.fa);
    }
  }
  return tickers;
}

let tsetmcWatchPending: Promise<Record<string, unknown>[]> | null = null;

export function loadTsetmcMarketWatchRows(): Promise<Record<string, unknown>[]> {
  // Share one market-wide request across equities, gold funds and active drawers.
  if (!tsetmcWatchPending) {
    tsetmcWatchPending = fetchJson(TSETMC_MARKET_WATCH, true, {
      "User-Agent": CHROME_UA,
      Referer: "https://www.tsetmc.com/",
    }, TSETMC_TIMEOUT_MS).then(payload => {
      const rows = payload?.marketwatch ?? payload?.marketWatch;
      const valid = Array.isArray(rows) ? rows.filter(row => row && typeof row === "object" && !Array.isArray(row)) as Record<string, unknown>[] : [];
      if (!valid.length) throw new Error("TSETMC market watch returned no rows");
      return valid;
    }).finally(() => { tsetmcWatchPending = null; });
  }
  return tsetmcWatchPending;
}

export function quoteFromTsetmc(row: Record<string, unknown> | undefined): QuoteInput | null {
  if (!row) return null;
  const iranTrading = tsetmcTradingDetails(row);
  const last = iranTrading.lastPrice ?? iranTrading.closingPrice;
  if (last == null) return null;
  const yesterday = rialToToman(row.py) ?? rialToToman(row.priceYesterday);
  return {
    price: last,
    changePercent: yesterday != null ? ((last - yesterday) / yesterday) * 100 : null,
    iranTrading,
    high: rialToToman(row.pmx) ?? rialToToman(row.priceMax),
    low: rialToToman(row.pmn) ?? rialToToman(row.priceMin),
  };
}

async function loadTsetmcIranQuotes() {
  const rows = await loadTsetmcMarketWatchRows();
  const byTicker = new Map<string, Record<string, unknown>>();
  const byInsId = new Map<string, Record<string, unknown>>();
  for (const row of rows) {
    const insId = String(row?.insID ?? "");
    if (insId) byInsId.set(insId, row);
    if (!insId.startsWith("IRTK")) continue;
    const ticker = normalizeFa(row?.lva);
    if (!ticker || /\d$/.test(ticker)) continue;
    byTicker.set(ticker, row);
  }
  const mapped: Record<string, QuoteInput> = {};
  const applyRow = (id: string, row: Record<string, unknown> | undefined) => {
    const quote = quoteFromTsetmc(row);
    if (quote) mapped[id] = quote;
  };
  for (const [id, ticker] of Object.entries(GOLD_FUND_TICKERS)) {
    applyRow(id, byTicker.get(ticker));
  }
  for (const [id, insId] of Object.entries(TSETMC_INS_ID)) {
    applyRow(id, byInsId.get(insId));
  }
  if (Object.keys(mapped).length === 0) {
    throw new Error("TSETMC market watch returned no Iran quotes");
  }
  return mapped;
}

export function quoteFromShakhesban(row: Record<string, unknown> | undefined): QuoteInput | null {
  if (!row) return null;
  const iranTrading = shakhesbanTradingDetails(row);
  const last = iranTrading.lastPrice ?? iranTrading.closingPrice;
  if (last == null) return null;
  const yesterday = rialToToman(row.yesterday_price);
  const changePct = Number(row.change_pct);
  const change =
    yesterday != null && yesterday !== 0
      ? ((last - yesterday) / yesterday) * 100
      : Number.isFinite(changePct)
        ? changePct * 100
        : null;
  return {
    price: last,
    changePercent: change,
    iranTrading,
    high: rialToToman(row.high_price),
    low: rialToToman(row.low_price),
  };
}

type ShakhesbanBoardRow = { quote?: Record<string, unknown> };

function readShakhesbanPage(payload: unknown): { rows: ShakhesbanBoardRow[]; total: number; received: number } {
  const outer = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
  const data = outer.data && typeof outer.data === "object" ? outer.data as Record<string, unknown> : {};
  const candidates = Array.isArray(payload) ? payload : outer.rows ?? data.rows ?? (Array.isArray(outer.data) ? outer.data : []);
  if (!Array.isArray(candidates)) return { rows: [], total: 0, received: 0 };
  const rows: ShakhesbanBoardRow[] = candidates.flatMap(raw => {
    if (!raw || typeof raw !== "object") return [];
    const entry = raw as Record<string, unknown>;
    const quote = entry.quote && typeof entry.quote === "object" ? entry.quote as Record<string, unknown> : entry;
    return typeof quote.symbol === "string" && quote.symbol.trim() ? [{ quote }] : [];
  });
  const pagination = outer.pagination && typeof outer.pagination === "object" ? outer.pagination as Record<string, unknown> : {};
  const total = Number(outer.total ?? data.total ?? pagination.total);
  return { rows, received: candidates.length, total: Number.isFinite(total) && total >= candidates.length ? total : candidates.length };
}

export async function loadShakhesbanBoard(slug: "stock" | "fund") {
  const headers = { "User-Agent": CHROME_UA, Referer: "https://www.shakhesban.com/" };
  const request = (offset: number) => fetchJson(
    `https://www.shakhesban.com/api/board?slug=${slug}&offset=${offset}&limit=${SHAKHESBAN_BOARD_LIMIT}`,
    false, headers, 8000,
  ).then(readShakhesbanPage);
  const first = await request(0);
  const rows = [...first.rows];
  if (!rows.length) throw new Error("Shakhesban returned an empty board");
  // Base offsets on the actual first page length, not the requested limit.
  // Some servers cap the limit and a single failed page must not discard the rest.
  const offsets: number[] = [];
  for (let offset = first.received; offset < Math.min(first.total, 4000) && offsets.length < 24; offset += first.received) offsets.push(offset);
  for (let index = 0; index < offsets.length; index += 6) {
    const pages = await Promise.allSettled(offsets.slice(index, index + 6).map(request));
    for (const page of pages) if (page.status === "fulfilled") rows.push(...page.value.rows);
  }
  return rows;
}

async function loadShakhesbanIranQuotes() {
  const [stocks, funds] = await Promise.allSettled([
    loadShakhesbanBoard("stock"),
    loadShakhesbanBoard("fund"),
  ]);
  const byTicker = new Map<string, Record<string, unknown>>();
  for (const row of [...(stocks.status === "fulfilled" ? stocks.value : []), ...(funds.status === "fulfilled" ? funds.value : [])]) {
    const ticker = normalizeFa(row?.quote?.symbol);
    if (!ticker || !row.quote) continue;
    byTicker.set(ticker, row.quote);
  }
  const tickers = await iranTickersById();
  const mapped: Record<string, QuoteInput> = {};
  for (const [id, ticker] of Object.entries(tickers)) {
    const quote = quoteFromShakhesban(byTicker.get(ticker));
    if (quote) mapped[id] = quote;
  }
  if (Object.keys(mapped).length === 0) {
    throw new Error("Shakhesban returned no Iran quotes");
  }
  return mapped;
}

async function loadGoldFundQuotes(ids: string[]) {
  if (goldFundCache && Date.now() - goldFundCache.at < 2000) {
    const missingCached = ids.filter((id) => !goldFundCache?.data[id]);
    if (missingCached.length === 0) return goldFundCache.data;
  }
  const mapped: Record<string, QuoteInput> = {};
  if (Date.now() >= tsetmcDownUntil) {
    try {
      Object.assign(mapped, await loadTsetmcIranQuotes());
      tsetmcDownUntil = 0;
    } catch {
      tsetmcDownUntil = Date.now() + TSETMC_DOWN_TTL_MS;
    }
  }
  const missing = ids.filter((id) => !mapped[id]);
  if (missing.length > 0) {
    try {
      const fallback = await loadShakhesbanIranQuotes();
      for (const [id, quote] of Object.entries(fallback)) mapped[id] ??= quote;
    } catch {
      undefined;
    }
  }
  goldFundCache = { at: Date.now(), data: mapped };
  return mapped;
}

let quoteMeta = new Map<string, Pick<MarketCatalogItem, "unit" | "logo">>();

function metaFor(id: string) {
  return quoteMeta.get(id) ?? { unit: "toman" as const, logo: "" };
}

function remember(id: string, quote: QuoteInput) {
  const meta = metaFor(id);
  const updatedAt = new Date().toISOString();
  const { sourceUpdatedAt, iranTrading } = quote;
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
  });
  return {
    id,
    price: quote.price,
    changePercent: quote.changePercent,
    high,
    low,
    unit: meta.unit,
    logo: meta.logo,
    stale: false,
    updatedAt,
    sourceUpdatedAt,
    iranTrading,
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

async function mapPool<T, R>(items: T[], limit: number, worker: (item: T) => Promise<R>) {
  const results: R[] = new Array(items.length);
  let index = 0;
  async function run() {
    while (index < items.length) {
      const current = index;
      index += 1;
      results[current] = await worker(items[current]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => run()));
  return results;
}

async function loadQuote(
  id: string,
  extras: {
    tgju: Record<string, QuoteInput>;
    goldFunds: Record<string, QuoteInput>;
    gecko: Record<string, QuoteInput>;
    stocks: Record<string, QuoteInput>;
    onlineGold: Record<string, QuoteInput>;
  },
): Promise<MarketQuote> {
  if (id === "usdt") return safeQuote(id, loadUsdtQuote);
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
  const [tgju, goldFunds, gecko, stocks, onlineGold] = await Promise.all([
    needsTgju ? loadTgjuQuotes().catch(() => ({})) : Promise.resolve({}),
    iranIds.length > 0 ? loadGoldFundQuotes(iranIds).catch(() => ({})) : Promise.resolve({}),
    cryptoIds.length > 0 ? loadGeckoQuotes(cryptoIds).catch(() => ({})) : Promise.resolve({}),
    stockIds.length > 0 ? loadStockQuotes(stockIds).catch(() => ({})) : Promise.resolve({}),
    onlineGoldIds.length > 0
      ? loadOnlineGoldQuotes(onlineGoldIds)
      : Promise.resolve({} as Record<string, QuoteInput>),
  ]);
  return mapPool(ids, 6, (id) => loadQuote(id, { tgju, goldFunds, gecko, stocks, onlineGold }));
}

async function loadOnlineGoldQuotes(ids: string[]) {
  const mapped: Record<string, QuoteInput> = {};
  await mapPool(ids, 4, async (id) => {
    try {
      mapped[id] = await ONLINE_GOLD_LOADERS[id]();
    } catch {
      undefined;
    }
  });
  return mapped;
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

export { valueAssetInToman } from "@/utils/asset-math";


export async function getPremarket(id: string) {
  const source = YAHOO_SYMBOLS[id];
  if (!source || source.symbol.startsWith("^")) return null;
  const data = await fetchJson(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(source.symbol)}?interval=1m&range=1d&includePrePost=true`);
  return extractPremarket(data?.chart?.result?.[0]);
}
