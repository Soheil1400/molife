import type { IranEquities, IranEquityGroup, IranIndex } from "@/model/iran-equities";
import type { MarketCatalogItem, MarketQuote } from "@/model/market";
import { iranIndustry } from "@/server/iran-industry";
import { loadShakhesbanBoard, quoteFromShakhesban } from "@/server/markets";
import { normalizeMarketSearch } from "@/utils/market-catalog";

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

const stockBoard = cacheLatest(() => loadShakhesbanBoard("stock"), 20_000);

export async function getIranEquities(catalog: readonly MarketCatalogItem[]) {
  return buildIranEquities(catalog, await stockBoard(), new Date().toISOString());
}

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
}, 20_000);
