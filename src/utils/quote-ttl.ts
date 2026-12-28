import type { MarketCategoryId } from "@/model/market";
import { marketSession } from "@/utils/market-session";

export const QUOTE_MIN_REFRESH_MS = 15_000;
export const QUOTE_CLIENT_POLL_MS = 30_000;
export const QUOTE_VIEWPORT_MARGIN = 4;
export const QUOTE_SCROLL_DEBOUNCE_MS = 500;
export const FIXED_INCOME_TTL_MS = 12 * 60 * 60_000;

const FAST_TTL_MS = 45_000;
const SESSION_TTL_MS = 90_000;

export function quoteTtlMs(
  id: string,
  category: MarketCategoryId | undefined,
  now = Date.now(),
) {
  if (category === "iranFixedIncome") return FIXED_INCOME_TTL_MS;
  const session = marketSession(id, category, now);
  if (session && !session.open) {
    if (session.nextOpen && session.nextOpen > now) {
      return Math.max(QUOTE_MIN_REFRESH_MS, session.nextOpen - now);
    }
    return FIXED_INCOME_TTL_MS;
  }
  if (
    category === "crypto" ||
    category === "currency" ||
    category === "onlineGold" ||
    category === "onlineSilver" ||
    category === "domestic" ||
    category === "commodities" ||
    id === "usdt" ||
    id === "gold" ||
    id === "silver"
  ) {
    return FAST_TTL_MS;
  }
  return SESSION_TTL_MS;
}

export function iranEquitiesCacheTtlMs(now = Date.now()) {
  return quoteTtlMs("ir_foolad", "iranStocks", now);
}
