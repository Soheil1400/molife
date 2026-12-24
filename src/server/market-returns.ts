import { CURRENCIES } from "@/utils/currencies";
import { getTreasuryHistory, isTreasuryYield } from "@/server/treasury-yields";
import { TSETMC_INS_CODE } from "@/server/tsetmc-iran";
import { getMarketCatalogMap, isKnownMarketId } from "@/server/market-catalog";
import type { MarketHistoryPoint, MarketReturns } from "@/model/market";
import {
  MARKET_RANGES,
  historyPricesToToman,
  marketHistoryChange,
  marketHistoryRange,
  normalizeMarketHistory,
  type MarketRange,
} from "@/utils/market-history";

export type { MarketReturns };

type Point = MarketHistoryPoint;

const DAY = 86_400;
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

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

const YAHOO_SYMBOLS: Record<string, string> = {
  silver: "SI=F",
  copper: "HG=F",
  brent: "BZ=F",
  wti: "CL=F",
  sp500: "^GSPC",
  nasdaq: "^IXIC",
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
  brkb: "BRK-B",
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

const TGJU_SYMBOLS: Record<string, string> = {
  ...Object.fromEntries(CURRENCIES.map(([code, key]) => [`fx_${code}`, key.toUpperCase()])),
  gold: "ONS",
  usdt: "crypto-tether-irr",
  quarter: "ROB",
  half: "NIM",
  emami: "SEKEE",
  bahar: "SEKEB",
  mesghal: "MESGHAL",
  gold18: "GERAM18",
  gold24: "GERAM24",
};

const GOLD_FUND_INS: Record<string, string> = {
  gf_ayar: "34144395039913458",
  gf_tala: "46700660505281786",
  gf_kahroba: "25559236668122210",
  gf_mesghal: "32469128621155736",
  gf_ganj: "58514988269776425",
  gf_gohar: "12390706505809150",
  gf_zarvan: "28255729477187163",
  gf_javaher: "38544104313215500",
  gf_tabesh: "9089296888187061",
  gf_raztoranj: "20244389840999638",
  gf_zar: "33254899395816171",
  gf_atash: "56987424987755487",
  gf_derakhshan: "61805666737517582",
  gf_riton: "14035144070182412",
  gf_altun: "28374437855144739",
  gf_nab: "30582275818828857",
  gf_zarfam: "33144542989832366",
  gf_jamtala: "35389487611786089",
  gf_zomorod: "64795751499397128",
  gf_emerald: "30895446582685604",
  gf_nafis: "4626686276232042",
  gf_golda: "48968268685622891",
  gf_lian: "6362118829011821",
  gf_zargar: "16817885126368964",
  gf_ghirat: "6237807001018762",
  gf_goldis: "68376789401977331",
  gf_miras: "53633583359422860",
  gf_rozgold: "17244733069907210",
  gf_neginfars: "53514992320442853",
  gf_hira: "60406254194457384",
  gf_dorna: "17248898258246807",
  gf_hamyan: "50072269736641214",
  gf_mehrgold: "48961821709187018",
  gf_dafineh: "13117618204212939",
  gf_gholakgold: "20611778787745873",
  gf_taj: "59477797914603737",
  gf_zariran: "7171962866271439",
  gf_medal: "14481142092773857",
};

const NO_HISTORY = new Set(["daric", "melligold", "digikala", "zarpin", "tabdeal"]);

const cache = new Map<string, { at: number; value: MarketReturns }>();

function emptyReturns(id: string): MarketReturns {
  return { id, month: null, quarter: null, half: null, year: null };
}

function roundPercent(value: number) {
  return Math.round(value * 100) / 100;
}

function returnsFromPoints(id: string, points: Point[]): MarketReturns {
  const history = normalizeMarketHistory(points);
  const result: MarketReturns = { ...emptyReturns(id), history };
  if (id === "gold") result.historySource = "TGJU · ONS";
  if (id === "silver") result.historySource = "Yahoo Finance · SI=F";

  for (const range of Object.keys(MARKET_RANGES) as MarketRange[]) {
    const change = marketHistoryChange(marketHistoryRange(history, range));
    result[range] = change == null ? null : roundPercent(change);
  }
  return result;
}

const TSETMC_TIMEOUT_MS = 4000;
const TSETMC_DOWN_TTL_MS = 5 * 60 * 1000;
let tsetmcDownUntil = 0;

async function fetchJson(url: string, headers?: Record<string, string>, timeoutMs = 15000) {
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      Accept: "application/json",
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      ...headers,
    },
  });
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.json();
}

async function loadGeckoPoints(id: string) {
  const geckoId = CRYPTO_GECKO[id];
  const data = await fetchJson(
    `https://api.coingecko.com/api/v3/coins/${geckoId}/market_chart?vs_currency=usd&days=365&interval=daily`,
  );
  return ((data?.prices ?? []) as Array<[unknown, unknown]>).map(([time, price]) => ({
    t: Number(time) / 1000,
    p: Number(price),
  }));
}

async function loadYahooPoints(symbol: string) {
  const data = await fetchJson(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1y&interval=1d`,
  );
  const result = data?.chart?.result?.[0];
  const times = (result?.timestamp ?? []) as unknown[];
  const closes = (result?.indicators?.quote?.[0]?.close ?? []) as unknown[];
  return times.map((time, index) => ({
    t: Number(time),
    p: Number(closes[index]),
  }));
}

async function loadTgjuPoints(id: string) {
  const now = Math.floor(Date.now() / 1000);
  const from = now - 400 * DAY;
  const data = await fetchJson(
    `https://platform.tgju.org/fa/tvdata/history?symbol=${encodeURIComponent(TGJU_SYMBOLS[id])}&resolution=1D&from=${from}&to=${now}`,
  );
  const times = (data?.t ?? []) as unknown[];
  const closes = (data?.c ?? []) as unknown[];
  return times.map((time, index) => ({
    t: Number(time),
    p: Number(closes[index]),
  }));
}

async function loadTsetmcPoints(id: string): Promise<Point[]> {
  const ins = GOLD_FUND_INS[id] ?? TSETMC_INS_CODE[id];
  const data = await fetchJson(
    `https://cdn.tsetmc.com/api/ClosingPrice/GetClosingPriceDailyList/${ins}/500`,
    undefined,
    TSETMC_TIMEOUT_MS,
  );
  const rows = Array.isArray(data?.closingPriceDaily) ? data.closingPriceDaily : [];
  return rows.map((row: { dEven?: unknown; pClosing?: unknown; pDrCotVal?: unknown }) => {
    const day = Number(row.dEven);
    const year = Math.floor(day / 10000);
    const month = Math.floor(day / 100) % 100;
    const date = day % 100;
    const close = Number(row.pClosing);
    const last = Number(row.pDrCotVal);
    return {
      t: Date.UTC(year, month - 1, date) / 1000,
      p: Number.isFinite(close) && close > 0 ? close : last,
    };
  });
}

async function loadShakhesbanPoints(id: string) {
  const catalog = await getMarketCatalogMap();
  const ticker = String(catalog[id]?.fa ?? "").trim();
  if (!ticker) throw new Error(`No Shakhesban ticker for ${id}`);
  const market = id.startsWith("ir_") ? "stock" : "fund";
  for (const symbol of [ticker, `${ticker} `]) {
    const data = await fetchJson(
      `https://www.shakhesban.com/api/tv/bars?market=${market}&symbol=${encodeURIComponent(symbol)}&res=1D`,
      { Referer: "https://www.shakhesban.com/" },
    );
    const times = Array.isArray(data?.t) ? data.t : [];
    const closes = Array.isArray(data?.c) ? data.c : [];
    if (data?.s === "ok" && times.length > 0) {
      return times.map((time: unknown, index: number) => ({
        t: Number(time),
        p: Number(closes[index]),
      }));
    }
  }
  throw new Error(`No Shakhesban history for ${id}`);
}

async function loadGoldFundPoints(id: string) {
  if (Date.now() >= tsetmcDownUntil) {
    try {
      const points = await loadTsetmcPoints(id);
      if (points.some((point) => Number.isFinite(point.p) && point.p > 0)) {
        tsetmcDownUntil = 0;
        return points;
      }
    } catch {
      tsetmcDownUntil = Date.now() + TSETMC_DOWN_TTL_MS;
    }
  }
  return loadShakhesbanPoints(id);
}

async function loadWallgoldPoints() {
  const data = await fetchJson(
    "https://api.wallgold.ir/api/v1/chart?chartType=yearly&symbol=GLD_18C_750TMN",
  );
  const rows = Array.isArray(data?.result?.chart?.data) ? data.result.chart.data : [];
  return rows.map((row: { date?: unknown; close?: unknown }) => ({
    t: Date.parse(String(row.date ?? "")) / 1000,
    p: Number(row.close),
  }));
}

async function loadTalaseaPoints() {
  const data = await fetchJson("https://api.talasea.ir/api/market/getGoldPriceHistory?period=year", {
    Origin: "https://talasea.ir",
    Referer: "https://talasea.ir/",
  });
  const rows = Array.isArray(data) ? data : [];
  return rows.map((row: { createdAt?: unknown; price?: unknown }) => ({
    t: Date.parse(String(row.createdAt ?? "")) / 1000,
    p: Number(row.price),
  }));
}

async function loadMilliPoints() {
  const data = await fetchJson("https://milli.gold/api/v1/public/milli-price/widget");
  const rows = Array.isArray(data?.data?.prices?.MONTHLY) ? data.data.prices.MONTHLY : [];
  return rows.map((row: { timestamp?: unknown; value?: unknown }) => ({
    t: Number(row.timestamp) / 1000,
    p: Number(row.value),
  }));
}

async function loadPoints(id: string): Promise<Point[]> {
  if (NO_HISTORY.has(id)) return [];
  if (isTreasuryYield(id)) return getTreasuryHistory(id);
  if (CRYPTO_GECKO[id]) {
    try {
      return await loadGeckoPoints(id);
    } catch {
      const symbol = CRYPTO_YAHOO[id];
      if (!symbol) throw new Error(`No crypto history for ${id}`);
      return loadYahooPoints(symbol);
    }
  }
  if (YAHOO_SYMBOLS[id]) return loadYahooPoints(YAHOO_SYMBOLS[id]);
  if (TGJU_SYMBOLS[id]) return historyPricesToToman(id, await loadTgjuPoints(id));
  if (GOLD_FUND_INS[id] || TSETMC_INS_CODE[id]) {
    return historyPricesToToman(id, await loadGoldFundPoints(id));
  }
  if (id === "wallgold") return loadWallgoldPoints();
  if (id === "talasea") return loadTalaseaPoints();
  if (id === "milli") return loadMilliPoints();
  return [];
}

export async function getMarketReturns(id: string): Promise<MarketReturns> {
  if (!(await isKnownMarketId(id))) return emptyReturns(id);
  const cacheKey = `toman:${id}`;
  const cached = cache.get(cacheKey);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.value;
  try {
    const value = returnsFromPoints(id, await loadPoints(id));
    if (!value.history?.length && cached?.value.history?.length) return cached.value;
    if (value.history?.length || NO_HISTORY.has(id)) cache.set(cacheKey, { at: Date.now(), value });
    return value;
  } catch {
    return cached?.value ?? emptyReturns(id);
  }
}
