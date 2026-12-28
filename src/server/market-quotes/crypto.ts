import { fetchJson, finiteOrNull, QUOTE_TTL_MS } from "./shared";
import type { QuoteInput } from "./types";

export const CRYPTO_GECKO: Record<string, string> = {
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

export const CRYPTO_YAHOO: Record<string, string> = {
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

export async function loadUsdtQuote() {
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

let geckoCache: { at: number; data: Record<string, QuoteInput> } | null = null;

export async function loadGeckoQuotes(ids: string[]) {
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
