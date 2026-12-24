import type { MarketCategoryId } from "@/model/market";

const DAY = 86_400_000;
const NY = "America/New_York";
const LONDON = "Europe/London";
const TEHRAN = "Asia/Tehran";
// Published NYSE calendar: https://www.nyse.com/trade/hours-calendars
const HOLIDAYS = new Set([
  "2026-01-01","2026-01-19","2026-02-16","2026-04-03","2026-05-25","2026-06-19","2026-07-03","2026-09-07","2026-11-26","2026-12-25",
  "2027-01-01","2027-01-18","2027-02-15","2027-03-26","2027-05-31","2027-06-18","2027-07-05","2027-09-06","2027-11-25","2027-12-24",
  "2028-01-17","2028-02-21","2028-04-14","2028-05-29","2028-06-19","2028-07-04","2028-09-04","2028-11-23","2028-12-25",
]);
const EARLY = new Set(["2026-11-27","2026-12-24","2027-11-26","2028-07-03","2028-11-24"]);
const formatters = new Map<string, Intl.DateTimeFormat>();
function parts(ms: number, zone: string) {
  let formatter = formatters.get(zone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    formatters.set(zone, formatter);
  }
  const p = Object.fromEntries(formatter.formatToParts(ms).map(({ type, value }) => [type, Number(value)]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
}
function localDay(ms: number, zone: string) { return Math.floor(parts(ms, zone) / DAY) * DAY; }
function at(day: number, minute: number, zone: string) {
  const local = day + minute * 60_000;
  let utc = local;
  for (let i = 0; i < 3; i++) utc += local - parts(utc, zone);
  return utc;
}
function dateKey(day: number) { return new Date(day).toISOString().slice(0, 10); }
export type MarketSession = { open: boolean; nextOpen: number | null; todayOpen: number | null; estimated: boolean };

export function marketSession(id: string, category: MarketCategoryId | undefined, now = Date.now()): MarketSession | null {
  const isStock = category === "stocks";
  const isBrent = id === "brent";
  const isCme = ["gold", "silver", "copper", "wti"].includes(id);
  // Crypto is continuously traded. The Treasury entries are published yields, not exchange-traded symbols.
  if (!isStock && !isBrent && !isCme) return null;
  const zone = isBrent ? LONDON : NY;
  const day = localDay(now, zone);
  const sessions: { start: number; end: number }[] = [];
  for (let offset = -1; offset <= 10; offset++) {
    const d = day + offset * DAY;
    const weekday = new Date(d).getUTCDay();
    const key = dateKey(d);
    if (isStock) {
      if (weekday === 0 || weekday === 6 || HOLIDAYS.has(key)) continue;
      sessions.push({ start: at(d, 9 * 60 + 30, zone), end: at(d, (EARLY.has(key) ? 13 : 16) * 60, zone) });
    } else if (isBrent) {
      // ICE Brent standard weekly timetable (temporary changes/holidays may differ).
      if (weekday === 0) sessions.push({ start: at(d, 23 * 60, zone), end: at(d + DAY, 23 * 60, zone) });
      else if (weekday >= 1 && weekday <= 5 && weekday !== 1) sessions.push({ start: at(d, 60, zone), end: at(d, 23 * 60, zone) });
    } else if (weekday >= 0 && weekday <= 4) {
      // CME Globex standard session, used as an estimate for global spot metals as well.
      sessions.push({ start: at(d, 18 * 60, zone), end: at(d + DAY, 17 * 60, zone) });
    }
  }
  const open = sessions.some((session) => now >= session.start && now < session.end);
  const nextOpen = sessions.find((session) => session.start > now)?.start ?? null;
  const todayOpen = sessions.find((session) => localDay(session.start, TEHRAN) === localDay(now, TEHRAN))?.start ?? null;
  const year = new Date(day).getUTCFullYear();
  return { open, nextOpen, todayOpen, estimated: !isStock || year < 2026 || year > 2028 };
}

export function formatMarketOpening(timestamp: number, locale: "fa" | "en", now = Date.now()) {
  const sameDay = localDay(timestamp, TEHRAN) === localDay(now, TEHRAN);
  return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", {
    timeZone: TEHRAN,
    ...(sameDay ? {} : { weekday: "long", month: "short", day: "numeric" }),
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(timestamp);
}

export type PremarketQuote = { price: number; changePercent: number | null; updatedAt: string };
export function extractPremarket(result: unknown, now = Date.now()): PremarketQuote | null {
  if (!result || typeof result !== "object") return null;
  const chart = result as { meta?: { currentTradingPeriod?: { pre?: { start?: number; end?: number } }; chartPreviousClose?: number; previousClose?: number };
    timestamp?: number[]; indicators?: { quote?: { close?: (number | null)[] }[] } };
  const pre = chart.meta?.currentTradingPeriod?.pre;
  if (!pre?.start || !pre.end || localDay(pre.start * 1000, NY) !== localDay(now, NY)) return null;
  const closes = chart.indicators?.quote?.[0]?.close ?? [];
  const stamps = chart.timestamp ?? [];
  for (let i = stamps.length - 1; i >= 0; i--) {
    const t = stamps[i];
    const value = closes[i];
    if (t >= pre.start && t < pre.end && t * 1000 <= now && typeof value === "number" && Number.isFinite(value) && value > 0) {
      const previous = chart.meta?.chartPreviousClose ?? chart.meta?.previousClose;
      return { price: value, changePercent: previous && previous > 0 ? (value / previous - 1) * 100 : null, updatedAt: new Date(t * 1000).toISOString() };
    }
  }
  return null;
}
