import type { SilverPlatformQuote } from "@/model/market";
import { SILVER_ID_BY_SLUG } from "@/utils/online-silver-platforms";

export const SILVER_PRICE_URL = "https://api.zarscope.com/api/platforms/price-compare/?metal=silver";
type SilverQuoteInput = {
  price: number;
  changePercent: number | null;
  high?: number | null;
  low?: number | null;
  sourceUpdatedAt: string | null;
  stale: boolean;
  silverPlatform: SilverPlatformQuote;
};
const positive = (value: unknown) => {
  const num = typeof value === "number" || (typeof value === "string" && value.trim()) ? Number(value) : NaN;
  return Number.isFinite(num) && num > 0 ? num : null;
};
function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? value as Record<string, unknown> : {};
}
function iso(value: unknown) {
  return typeof value === "string" && Number.isFinite(Date.parse(value)) ? new Date(value).toISOString() : null;
}

export function parseSilverQuotes(payload: unknown): Record<string, SilverQuoteInput> {
  if (!Array.isArray(payload)) throw new Error("Invalid silver price response");
  const quotes: Record<string, SilverQuoteInput> = {};
  for (const raw of payload) {
    const row = record(raw);
    const platform = record(row.platform);
    const id = typeof platform.slug === "string" ? SILVER_ID_BY_SLUG.get(platform.slug) : undefined;
    if (!id || row.metal !== "silver") continue;
    const terms = record(row.terms);
    const buyPrice = positive(row.latest_buy_price);
    const sellPrice = positive(row.latest_sell_price);
    const sourceUpdatedAt = iso(row.last_success_at) ?? iso(row.latest_fetched_at);
    const noSource = row.has_live_source === false || row.price_state === "no_source";
    const tradeActive = row.trade_active === false || row.is_active === false ? false : row.trade_active === true ? true : null;
    const fresh = !noSource && row.is_fresh === true && row.is_stale !== true && row.is_active !== false && !!sourceUpdatedAt && buyPrice !== null;
    // The source prices are already toman per gram, not rial or ounce.
    quotes[id] = {
      price: noSource ? 0 : buyPrice ?? 0,
      changePercent: null,
      sourceUpdatedAt,
      stale: !fresh,
      silverPlatform: {
        buyPrice: noSource ? null : buyPrice,
        sellPrice: noSource ? null : sellPrice,
        buyCost: noSource ? null : positive(row.buy_cost_per_gram),
        sellNet: noSource ? null : positive(row.sell_net_per_gram),
        tradeActive,
        noSource,
        boardOnly: id === "os_digigold",
        purity: typeof terms.purity_label === "string" ? terms.purity_label : null,
      },
    };
  }
  return quotes;
}

// The provider retains the legacy field name buy_price_per_gram_18k even
// when metal=silver. Values in this explicitly silver-scoped feed are toman/g.
export const SILVER_DAY_URL = "https://api.zarscope.com/api/price-ticks/platforms/history/?metal=silver&hours=24";

export function applySilverDayStats(quotes: Record<string, SilverQuoteInput>, history: unknown) {
  if (!Array.isArray(history)) return quotes;
  for (const raw of history) {
    const row = record(raw);
    const id = typeof row.platform_slug === "string" ? SILVER_ID_BY_SLUG.get(row.platform_slug) : undefined;
    const quote = id ? quotes[id] : undefined;
    if (!quote || quote.stale || !quote.sourceUpdatedAt || !Array.isArray(row.points)) continue;
    const end = Date.parse(quote.sourceUpdatedAt);
    const start = end - 24 * 60 * 60_000;
    const points = row.points.map(rawPoint => {
      const point = record(rawPoint);
      return { t: Date.parse(String(point.fetched_at ?? "")), p: positive(point.buy_price_per_gram_18k) };
    }).filter((p): p is { t: number; p: number } => p.p !== null && p.t >= start && p.t <= end).sort((a, b) => a.t - b.t);
    // Do not label a short newly established feed as a full 24-hour return.
    if (!points.length || points[0].t > start + 2 * 60 * 60_000) continue;
    const prices = [...points.map(p => p.p), quote.price];
    quote.high = Math.max(...prices);
    quote.low = Math.min(...prices);
    quote.changePercent = (quote.price / points[0].p - 1) * 100;
  }
  return quotes;
}

let cache: { at: number; data: Record<string, SilverQuoteInput> } | undefined;
let pending: Promise<Record<string, SilverQuoteInput>> | undefined;
export async function loadOnlineSilverQuotes() {
  if (cache && Date.now() - cache.at < 60_000) return cache.data;
  if (!pending) {
    pending = (async () => {
      const request = async (url: string) => {
        const response = await fetch(url, {
          cache: "no-store",
          signal: AbortSignal.timeout(8000),
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error(`Silver price HTTP ${response.status}`);
        return response.json();
      };
      const [prices, history] = await Promise.all([request(SILVER_PRICE_URL), request(SILVER_DAY_URL).catch(() => null)]);
      const data = applySilverDayStats(parseSilverQuotes(prices), history);
      cache = { at: Date.now(), data };
      return data;
    })().finally(() => { pending = undefined; });
  }
  return pending;
}
