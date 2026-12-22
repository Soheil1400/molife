import {
  ASSET_QUOTE_IDS,
  MARKET_CATALOG_MAP,
  isMarketId,
  type MarketUnit,
} from "@/lib/market-catalog";

export type { MarketUnit };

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
};

type QuoteInput = {
  price: number;
  changePercent: number | null;
  high?: number | null;
  low?: number | null;
};

type CacheEntry = {
  price: number;
  changePercent: number | null;
  high: number | null;
  low: number | null;
  updatedAt: string;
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
};

const YAHOO_SYMBOLS: Record<string, { symbol: string; live?: boolean }> = {
  gold: { symbol: "GC=F", live: true },
  silver: { symbol: "SI=F", live: true },
  copper: { symbol: "HG=F", live: true },
  brent: { symbol: "BZ=F", live: true },
  wti: { symbol: "CL=F", live: true },
  bond30: { symbol: "^TYX" },
  bond10: { symbol: "^TNX" },
  bond2: { symbol: "2YY=F" },
  sp500: { symbol: "^GSPC" },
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
};

const TGJU_KEYS: Record<string, string> = {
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

async function fetchJson(url: string, bustQuery = true) {
  const response = await fetch(bustQuery ? withCacheBust(url) : url, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: {
      Accept: "application/json",
      "Cache-Control": "no-cache",
      Pragma: "no-cache",
      "User-Agent": "Mozilla/5.0 MoneyManager/1.0",
      "X-Request-Time": `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    },
  });
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

async function yahooQuote(symbol: string, live = false) {
  const query = live ? "interval=1m&range=1d" : "interval=1d&range=5d";
  const data = await fetchJson(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?${query}`,
  );
  const result = data?.chart?.result?.[0];
  const meta = result?.meta;
  const closes = (result?.indicators?.quote?.[0]?.close ?? []) as Array<number | null>;
  const lastClose = [...closes].reverse().find((value) => Number.isFinite(value));
  const price = Number(live ? (lastClose ?? meta?.regularMarketPrice) : meta?.regularMarketPrice);
  if (!Number.isFinite(price)) throw new Error(`No Yahoo price for ${symbol}`);
  const change = Number(meta?.regularMarketChangePercent);
  return {
    price,
    changePercent: Number.isFinite(change) ? change : null,
    high: finiteOrNull(meta?.regularMarketDayHigh),
    low: finiteOrNull(meta?.regularMarketDayLow),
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

async function loadGoldQuote() {
  try {
    return await yahooQuote("GC=F", true);
  } catch {
    const data = await fetchJson("https://api.gold-api.com/price/XAU", false);
    const price = Number(data?.price);
    if (!Number.isFinite(price)) throw new Error("No gold price");
    try {
      const yahoo = await yahooQuote("GC=F", true);
      return { price, changePercent: yahoo.changePercent, high: yahoo.high, low: yahoo.low };
    } catch {
      return { price, changePercent: null, high: null, low: null };
    }
  }
}

let geckoCache: { at: number; data: Record<string, QuoteInput> } | null = null;

async function loadGeckoQuotes(ids: string[]) {
  if (geckoCache && Date.now() - geckoCache.at < 8000) {
    const missing = ids.filter((id) => !geckoCache?.data[id]);
    if (missing.length === 0) return geckoCache.data;
  }
  const geckoIds = [...new Set(ids.map((id) => CRYPTO_GECKO[id]).filter(Boolean))];
  if (geckoIds.length === 0) return {};
  const data = await fetchJson(
    `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${geckoIds.join(",")}&price_change_percentage=24h`,
    false,
  );
  const byGecko = new Map(
    (Array.isArray(data) ? data : []).map((item: { id?: string }) => [item.id, item]),
  );
  const mapped: Record<string, QuoteInput> = { ...(geckoCache?.data ?? {}) };
  for (const id of ids) {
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
  if (tgjuCache && Date.now() - tgjuCache.at < 8000) return tgjuCache.data;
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
      price: rial / 10,
      changePercent: change,
      high: high != null ? high / 10 : null,
      low: low != null ? low / 10 : null,
    };
  }
  tgjuCache = { at: Date.now(), data: mapped };
  return mapped;
}

let goldFundCache: { at: number; data: Record<string, QuoteInput> } | null = null;

async function loadGoldFundQuotes() {
  if (goldFundCache && Date.now() - goldFundCache.at < 2000) return goldFundCache.data;
  const payload = await fetchJson(TSETMC_MARKET_WATCH, true);
  const rows = Array.isArray(payload?.marketwatch) ? payload.marketwatch : [];
  const byTicker = new Map<string, Record<string, unknown>>();
  for (const row of rows) {
    const insId = String(row?.insID ?? "");
    if (!insId.startsWith("IRTK")) continue;
    const ticker = normalizeFa(row?.lva);
    if (!ticker || /\d$/.test(ticker)) continue;
    byTicker.set(ticker, row);
  }
  const mapped: Record<string, QuoteInput> = {};
  for (const [id, ticker] of Object.entries(GOLD_FUND_TICKERS)) {
    const row = byTicker.get(ticker);
    if (!row) continue;
    const last = rialToToman(row.pdv) ?? rialToToman(row.pcl) ?? rialToToman(row.pClosing);
    if (last == null) continue;
    const yesterday = rialToToman(row.py) ?? rialToToman(row.yClose);
    const change =
      yesterday != null && yesterday !== 0 ? ((last - yesterday) / yesterday) * 100 : null;
    mapped[id] = {
      price: last,
      changePercent: change,
      high: rialToToman(row.pmx) ?? rialToToman(row.priceMax),
      low: rialToToman(row.pmn) ?? rialToToman(row.priceMin),
    };
  }
  goldFundCache = { at: Date.now(), data: mapped };
  return mapped;
}

function remember(id: string, quote: QuoteInput) {
  const meta = MARKET_CATALOG_MAP[id];
  const updatedAt = new Date().toISOString();
  const high = quote.high ?? null;
  const low = quote.low ?? null;
  lastGood.set(id, {
    price: quote.price,
    changePercent: quote.changePercent,
    high,
    low,
    updatedAt,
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
  } satisfies MarketQuote;
}

function fallback(id: string): MarketQuote {
  const meta = MARKET_CATALOG_MAP[id];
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
  },
): Promise<MarketQuote> {
  if (id === "usdt") return safeQuote(id, loadUsdtQuote);
  if (id === "wallgold") return safeQuote(id, loadWallgoldQuote);
  if (id === "gold") return safeQuote(id, loadGoldQuote);
  if (GOLD_FUND_TICKERS[id]) {
    return safeQuote(id, async () => {
      const quote = extras.goldFunds[id];
      if (!quote) throw new Error(`No gold fund price for ${id}`);
      return quote;
    });
  }
  if (CRYPTO_GECKO[id]) {
    return safeQuote(id, async () => {
      const yahooSymbol = CRYPTO_YAHOO[id];
      if (yahooSymbol) {
        try {
          return await yahooQuote(yahooSymbol);
        } catch {
          undefined;
        }
      }
      const geckoQuotes: Record<string, QuoteInput> = await loadGeckoQuotes([id]).catch(
        () => ({}),
      );
      const gecko = geckoQuotes[id];
      if (gecko) return gecko;
      if (id === "btc" || id === "eth") {
        const data = await fetchJson(
          `https://api.gold-api.com/price/${id === "btc" ? "BTC" : "ETH"}`,
          false,
        );
        const price = Number(data?.price);
        if (!Number.isFinite(price)) throw new Error(`No ${id} price`);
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
  const yahoo = YAHOO_SYMBOLS[id];
  if (yahoo) return safeQuote(id, () => yahooQuote(yahoo.symbol, yahoo.live));
  return fallback(id);
}

const inflightQuotes = new Map<string, Promise<MarketQuote[]>>();

async function loadMarketQuotes(ids: string[]): Promise<MarketQuote[]> {
  const needsTgju = ids.some((id) => TGJU_KEYS[id]);
  const needsGoldFunds = ids.some((id) => GOLD_FUND_TICKERS[id]);
  const [tgju, goldFunds] = await Promise.all([
    needsTgju ? loadTgjuQuotes().catch(() => ({})) : Promise.resolve({}),
    needsGoldFunds ? loadGoldFundQuotes().catch(() => ({})) : Promise.resolve({}),
  ]);
  return mapPool(ids, 6, (id) => loadQuote(id, { tgju, goldFunds }));
}

export async function getMarketQuotes(ids?: string[]): Promise<MarketQuote[]> {
  const requested = (ids ?? [...ASSET_QUOTE_IDS]).filter(isMarketId);
  const unique = [...new Set(requested)];
  if (unique.length === 0) return [];
  const key = unique.slice().sort().join(",");
  const pending = inflightQuotes.get(key);
  if (pending) return pending;
  const task = loadMarketQuotes(unique).finally(() => {
    inflightQuotes.delete(key);
  });
  inflightQuotes.set(key, task);
  return task;
}

export function quoteMap(quotes: MarketQuote[]) {
  return Object.fromEntries(quotes.map((quote) => [quote.id, quote]));
}

export function valueAssetInToman(
  type: string,
  quantity: number,
  quotes: Record<string, MarketQuote | undefined>,
  manualValue?: number | null,
) {
  const usdt = quotes.usdt?.price ?? 0;
  if (type === "cash") return quantity;
  if (type === "other") return manualValue ?? 0;
  if (type === "usdt") return quantity * (quotes.usdt?.price ?? 0);
  if (type === "gold18") return quantity * (quotes.wallgold?.price ?? 0);
  if (type === "gold_global") return quantity * (quotes.gold?.price ?? 0) * usdt;
  if (type === "btc") return quantity * (quotes.btc?.price ?? 0) * usdt;
  if (type === "eth") return quantity * (quotes.eth?.price ?? 0) * usdt;
  if (type === "nvda") return quantity * (quotes.nvda?.price ?? 0) * usdt;
  if (type === "ant") return quantity * (quotes.ant?.price ?? 0) * usdt;
  if (type === "googl") return quantity * (quotes.googl?.price ?? 0) * usdt;
  return manualValue ?? 0;
}
