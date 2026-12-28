import { fetchJson, finiteOrNull, mapPool } from "./shared";
import type { QuoteInput } from "./types";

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

export const ONLINE_GOLD_LOADERS: Record<string, () => Promise<QuoteInput>> = {
  wallgold: loadWallgoldQuote,
  daric: loadDaricQuote,
  melligold: loadMelligoldQuote,
  milli: loadMilliQuote,
  digikala: loadDigikalaQuote,
  zarpin: loadZarpinQuote,
  talasea: loadTalaseaQuote,
  tabdeal: loadTabdealGoldQuote,
};

export async function loadOnlineGoldQuotes(ids: string[]) {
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
