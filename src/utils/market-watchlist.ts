import {
  DEFAULT_BOND_IDS,
  DEFAULT_MARKET_IDS,
  LEGACY_DEFAULT_MARKET_IDS,
} from "@/utils/market-catalog";
import { currencyCode } from "@/utils/currencies";
import type { MarketQuote } from "@/model/market";

export const MARKET_ORDER_KEY = "mm_market_order";
export const MARKET_ORDER_EVENT = "molife-watchlist-changed";

export function sameIds(left: string[], right: readonly string[]) {
  if (left.length !== right.length) return false;
  const set = new Set(left);
  return right.every((id) => set.has(id));
}

export function persistOrder(ids: string[]) {
  localStorage.setItem(MARKET_ORDER_KEY, JSON.stringify(ids));
  window.dispatchEvent(new Event(MARKET_ORDER_EVENT));
}

export function readOrder(knownIds?: Iterable<string>) {
  const known = knownIds ? new Set(knownIds) : null;
  try {
    const raw = localStorage.getItem(MARKET_ORDER_KEY);
    if (raw == null) return [...DEFAULT_MARKET_IDS];
    const stored = JSON.parse(raw);
    if (Array.isArray(stored) && stored.every((item) => typeof item === "string")) {
      const ids = [
        ...new Set(stored.filter((id) => (known ? known.has(id) : true))),
      ];
      if (sameIds(ids, LEGACY_DEFAULT_MARKET_IDS)) {
        const next = ids.filter(
          (id) => !DEFAULT_BOND_IDS.includes(id as (typeof DEFAULT_BOND_IDS)[number]),
        );
        persistOrder(next);
        return next;
      }
      return ids;
    }
  } catch {
    localStorage.removeItem(MARKET_ORDER_KEY);
  }
  return [...DEFAULT_MARKET_IDS];
}

export function quoteDigits(quote: MarketQuote) {
  if (currencyCode(quote.id) && [quote.price, quote.low, quote.high].some((value) => value != null && !Number.isInteger(value))) return 3;
  if (quote.id.startsWith("fi_")) return 2;
  return quote.unit === "toman" &&
    [quote.price, quote.low, quote.high].some(
      (value) => value != null && !Number.isInteger(value),
    )
    ? 1
    : 0;
}

export function orderQuotes(ids: string[], quotes: MarketQuote[] | undefined) {
  const map = new Map((quotes ?? []).map((quote) => [quote.id, quote]));
  return ids.map((id) => map.get(id) ?? null);
}
