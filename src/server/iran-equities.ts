import type { IranEquities, IranEquityGroup, IranIndex } from "@/model/iran-equities";
import type { MarketCatalogItem, MarketQuote } from "@/model/market";
import { iranIndustry, iranIndustryFromCode } from "@/server/iran-industry";
import { loadShakhesbanBoard, loadTsetmcMarketWatchRows, quoteFromShakhesban, quoteFromTsetmc } from "@/server/markets";
import { TSETMC_INS_CODE, TSETMC_INS_ID } from "@/server/tsetmc-iran";
import { normalizeMarketSearch } from "@/utils/market-catalog";
import { iranEquitiesCacheTtlMs } from "@/utils/quote-ttl";

function tickerKey(ticker: string) {
  return normalizeMarketSearch(ticker).replace(/[\s\u200c]/g, "");
}

function positive(value: unknown) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
}

export function buildIranEquities(
  catalog: readonly MarketCatalogItem[],
  board: Awaited<ReturnType<typeof loadShakhesbanBoard>>,
  updatedAt: string,
): IranEquities {
  const items = new Map(
    catalog.filter((item) => item.category === "iranStocks").map((item) => [tickerKey(item.fa), item]),
  );
  const groups = new Map<string, IranEquityGroup>();
  const caps = new Map<string, number>();
  const quotes: MarketQuote[] = [];
  const seen = new Set<string>();

  function groupFor(subgroup: string) {
    const industry = iranIndustry(subgroup);
    const group = groups.get(industry.id);
    if (group) return group;
    const created = { ...industry, marketCap: 0, ids: [] };
    groups.set(created.id, created);
    return created;
  }

  for (const { quote: row } of board) {
    if (!row || typeof row.symbol !== "string") continue;
    const ticker = tickerKey(row.symbol);
    if (!ticker || seen.has(ticker)) continue;
    seen.add(ticker);

    const group = groupFor(String(row.sector_name ?? ""));
    // Market cap is closing price times shares outstanding, in IRR on this feed.
    const cap = (positive(row.market_cap) || positive(row.final_price) * positive(row.share_count)) / 10;
    group.marketCap += cap;

    const item = items.get(ticker);
    if (!item) continue;
    group.ids.push(item.id);
    caps.set(item.id, cap);
    const quote = quoteFromShakhesban(row);
    if (quote) {
      quotes.push({
        ...quote,
        high: quote.high ?? null,
        low: quote.low ?? null,
        id: item.id,
        unit: item.unit,
        logo: item.logo,
        stale: false,
        updatedAt,
        sourceUpdatedAt: typeof row.ts === "string" ? row.ts : null,
      });
    }
  }

  for (const [ticker, item] of items) {
    if (!seen.has(ticker)) groupFor("").ids.push(item.id);
  }

  return {
    groups: [...groups.values()]
      .filter((group) => group.ids.length > 0)
      .sort((a, b) => b.marketCap - a.marketCap || a.id.localeCompare(b.id))
      .map((group) => ({
        ...group,
        ids: group.ids.sort((a, b) => (caps.get(b) ?? 0) - (caps.get(a) ?? 0)),
      })),
    quotes,
  };
}

export function parseIranIndex(html: string): IranIndex | null {
  for (const [row] of html.matchAll(/<tr(?:\s[^>]*)?>[\s\S]*?<\/tr>/gi)) {
    if (!/>\s*شاخص کل بورس\s*<\/a>/u.test(row)) continue;
    const cells = [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)]
      .map(([, cell]) => cell.replace(/<[^>]*>/g, "").trim());
    const value = Number(cells[3]?.replaceAll(",", ""));
    const change = Number.parseFloat(cells[5]?.replaceAll(",", "") ?? "");
    if (Number.isFinite(value) && value > 0) {
      return {
        value,
        changePercent: Number.isFinite(change) ? change : null,
        date: /^\d{4}\/\d{2}\/\d{2}$/.test(cells[6] ?? "") ? cells[6] : "",
      };
    }
  }
  return null;
}

function cacheLatest<T>(load: () => Promise<T>, ttl: number) {
  let cached: { data: T; at: number } | undefined;
  let pending: Promise<T> | undefined;
  return () => {
    if (cached && Date.now() - cached.at < ttl) return Promise.resolve(cached.data);
    pending ??= load().then((data) => {
      cached = { data, at: Date.now() };
      return data;
    }).finally(() => {
      pending = undefined;
    });
    return pending;
  };
}

export function buildTsetmcEquities(catalog: readonly MarketCatalogItem[], rows: Record<string, unknown>[], updatedAt: string): IranEquities {
  const byInsId = new Map<string, Record<string, unknown>>();
  const byCode = new Map<string, Record<string, unknown>>();
  const byTicker = new Map<string, Record<string, unknown>>();
  for (const row of rows) {
    const isin = String(row.insID ?? row.instrumentID ?? "").trim().toUpperCase();
    const code = String(row.insCode ?? "").trim();
    const ticker = tickerKey(String(row.lva ?? row.lVal18AFC ?? ""));
    if (isin) byInsId.set(isin, row);
    if (code) byCode.set(code, row);
    if (ticker && !/\d$/.test(ticker)) byTicker.set(ticker, row);
  }
  const groups = new Map<string, IranEquityGroup>();
  const caps = new Map<string, number>();
  const quotes: MarketQuote[] = [];
  for (const item of catalog) {
    if (item.category !== "iranStocks") continue;
    const row = byInsId.get(TSETMC_INS_ID[item.id]) ?? byCode.get(TSETMC_INS_CODE[item.id]) ?? byTicker.get(tickerKey(item.fa));
    const industry = iranIndustryFromCode(row?.csv ?? row?.cSecVal);
    const group = groups.get(industry.id) ?? { ...industry, marketCap: 0, ids: [] };
    groups.set(group.id, group);
    group.ids.push(item.id);
    const quote = quoteFromTsetmc(row);
    // Fallback group caps cover catalog equities (shares outstanding × closing price).
    const cap = (quote?.iranTrading?.closingPrice ?? 0) * positive(row?.ztd ?? row?.zTitad);
    group.marketCap += cap;
    caps.set(item.id, cap);
    if (quote) quotes.push({ ...quote, high: quote.high ?? null, low: quote.low ?? null,
      id: item.id, unit: item.unit, logo: item.logo, stale: false, updatedAt });
  }
  return {
    groups: [...groups.values()].sort((a, b) => b.marketCap - a.marketCap || a.id.localeCompare(b.id))
      .map(group => ({ ...group, ids: group.ids.sort((a, b) => (caps.get(b) ?? 0) - (caps.get(a) ?? 0)) })),
    quotes, source: "tsetmc", updatedAt,
  };
}

export function createIranEquitiesLoader(
  loadBoard = () => loadShakhesbanBoard("stock"),
  loadExchange = loadTsetmcMarketWatchRows,
  now = () => Date.now(),
) {
  let lastGood: IranEquities | undefined;
  let recent: { value: IranEquities; at: number } | undefined;
  let pending: Promise<IranEquities> | undefined;
  let boardRetryAt = 0;
  let exchangeRetryAt = 0;
  return async (catalog: readonly MarketCatalogItem[]): Promise<IranEquities> => {
    const time = now();
    if (recent && time - recent.at < iranEquitiesCacheTtlMs(time)) return recent.value;
    if (pending) return pending;
    pending = (async () => {
      const date = () => new Date(now()).toISOString();
      let primary: IranEquities | undefined;
      let fallback: IranEquities | undefined;
      const count = catalog.filter(item => item.category === "iranStocks").length;
      if (time >= boardRetryAt) {
        try {
          const result = buildIranEquities(catalog, await loadBoard(), date());
          if (!result.quotes.length && count) throw new Error("No recognized stock quotes");
          primary = { ...result, source: "shakhesban", updatedAt: result.quotes[0]?.updatedAt ?? date() };
        } catch { boardRetryAt = now() + 60_000; }
      }
      // A partial board (failed pagination/schema change) may still contain useful quotes.
      // Compare it with one full market-watch snapshot rather than merging different snapshots.
      if ((!primary || primary.quotes.length < count * 0.8) && time >= exchangeRetryAt) {
        try {
          fallback = buildTsetmcEquities(catalog, await loadExchange(), date());
          if (!fallback.quotes.length && count) throw new Error("No recognized TSETMC stocks");
        } catch { fallback = undefined; exchangeRetryAt = now() + 60_000; }
      }
      const best = primary && (!fallback || primary.quotes.length >= fallback.quotes.length) ? primary : fallback;
      let value: IranEquities;
      if (best?.quotes.length) {
        lastGood = best;
        value = best;
      } else if (lastGood) {
        value = { ...lastGood, source: "cache", quotes: lastGood.quotes.map(quote => ({ ...quote, stale: true })) };
      } else {
        value = { ...buildIranEquities(catalog, [], date()), source: "catalog" };
      }
      recent = { value, at: now() };
      return value;
    })().finally(() => { pending = undefined; });
    return pending;
  };
}

export const getIranEquities = createIranEquitiesLoader();

export const getIranIndex = cacheLatest(async () => {
  const response = await fetch("https://www.shakhesban.com/markets/index", {
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
    headers: { Accept: "text/html" },
  });
  if (!response.ok) throw new Error(`Index request failed: ${response.status}`);
  const index = parseIranIndex(await response.text());
  if (!index) throw new Error("Tehran exchange index is unavailable");
  return index;
}, 45_000);
