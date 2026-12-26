import { currencyCode, currencyQuoteDivisor } from "@/utils/currencies";
import type { Locale } from "@/model/constants";
import type { MarketHistoryPoint, MarketUnit } from "@/model/market";

export const MARKET_RANGES = {
  month: 30,
  quarter: 90,
  half: 180,
  year: 365,
} as const;

export type MarketRange = keyof typeof MARKET_RANGES;

const DAY = 86_400;
const MAX_START_GAP_DAYS = 7;

export function normalizeMarketHistory(points: MarketHistoryPoint[]): MarketHistoryPoint[] {
  const daily = new Map<number, MarketHistoryPoint>();
  for (const point of points) {
    if (!Number.isFinite(point.t) || point.t <= 0 ||
        !Number.isFinite(point.p) || point.p <= 0) continue;
    const day = Math.floor(point.t / DAY) * DAY;
    const previous = daily.get(day);
    if (!previous || point.t >= previous.t) daily.set(day, point);
  }
  const days = [...daily.keys()].sort((left, right) => left - right);
  const latest = days.at(-1);
  if (latest == null) return [];
  const earliest = latest - (MARKET_RANGES.year + MAX_START_GAP_DAYS) * DAY;
  return days.filter((day) => day >= earliest).map((day) => ({ t: day, p: daily.get(day)!.p }));
}

export function marketHistoryRange(history: readonly MarketHistoryPoint[], range: MarketRange) {
  const latest = history.at(-1);
  if (history.length < 2 || !latest) return [];
  const days = MARKET_RANGES[range];
  const target = latest.t - days * DAY;
  let start = history.findLastIndex((point) => point.t <= target);
  if (start === -1) start = 0;
  const maxGap = Math.min(days / 10, MAX_START_GAP_DAYS) * DAY;
  if (Math.abs(history[start].t - target) > maxGap) return [];
  return history.slice(start);
}

export function marketHistoryChange(points: readonly MarketHistoryPoint[]) {
  const first = points[0];
  const last = points.at(-1);
  if (points.length < 2 || !last || first.p <= 0) return null;
  return ((last.p - first.p) / first.p) * 100;
}

const TGJU_RIAL_IDS = new Set([
  "usdt",
  "quarter",
  "half",
  "emami",
  "bahar",
  "mesghal",
  "gold18",
  "gold24",
]);

export function historyUsesRial(id: string) {
  return Boolean(currencyCode(id)) || TGJU_RIAL_IDS.has(id) || id.startsWith("gf_") || id.startsWith("ir_") || id.startsWith("lv_") || id.startsWith("sf_") || id.startsWith("fi_");
}

export function historyPricesToToman(id: string, points: readonly MarketHistoryPoint[]) {
  if (!historyUsesRial(id)) return [...points];
  return points.map((point) => ({ ...point, p: point.p / currencyQuoteDivisor(id) }));
}

// The time axis stays LTR; isolate each Persian label so the compact unit
// ("هزار", "میلیون", etc.) follows the number in RTL reading order.
export function marketAxisLabel(label: string, unit: MarketUnit, locale: Locale) {
  const text = unit === "percent" ? `${label}${locale === "fa" ? "٪" : "%"}` : label;
  return locale === "fa" ? `\u2067${text}\u2069` : text;
}
