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
// Commodity exchange holiday exceptions use the trade date, not the evening start date.
// CME Globex: https://www.cmegroup.com/tools-information/holiday-calendar.html
// ICE Futures Europe: https://www.ice.com/holiday-hours
const COMMODITY_CLOSURES = new Set(["2026-01-01", "2026-04-03", "2026-12-25", "2027-01-01", "2027-03-26"]);
const CME_EARLY_CLOSE: Record<string, number> = { "2026-12-24": 13 * 60 + 45 };
const ICE_EARLY_CLOSE: Record<string, number> = { "2026-12-24": 19 * 60, "2026-12-31": 20 * 60 };
const EARLY = new Set(["2026-11-27","2026-12-24","2027-11-26","2028-07-03","2028-11-24"]);
// Iranian public holiday dates (1405–1406); exceptional closures are not known in advance.
// https://timestamp.ir/holidays-list/1405 and https://timestamp.ir/holidays-list/1406
const IRAN_HOLIDAYS = new Set([
  "2026-03-21","2026-03-22","2026-03-23","2026-03-24","2026-04-01","2026-04-02","2026-04-13",
  "2026-05-27","2026-06-04","2026-06-05","2026-06-24","2026-06-25","2026-08-04","2026-08-12","2026-08-13","2026-08-21","2026-08-30","2026-11-13","2026-12-23",
  "2027-01-06","2027-01-24","2027-02-11","2027-02-28","2027-03-10","2027-03-11","2027-03-20",
  "2027-03-21","2027-03-22","2027-03-23","2027-03-24","2027-04-01","2027-04-02","2027-04-03","2027-05-17","2027-05-25","2027-06-04","2027-06-05","2027-06-14","2027-06-15","2027-07-25","2027-08-02","2027-08-03","2027-08-11","2027-08-20","2027-11-03","2027-12-12","2027-12-26",
  "2028-01-13","2028-02-11","2028-02-17","2028-02-27","2028-02-28","2028-03-19",
]);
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
  for (let i = 0; i < 3; i++) {
    const correction = local - parts(utc, zone);
    if (!correction) break;
    utc += correction;
  }
  return utc;
}
function dateKey(day: number) { return new Date(day).toISOString().slice(0, 10); }
export type MarketSession = { open: boolean; nextOpen: number | null; todayOpen: number | null; estimated: boolean; sessionStart: number | null; sessionEnd: number | null };

export function marketSession(id: string, category: MarketCategoryId | undefined, now = Date.now()): MarketSession | null {
  const isStock = category === "stocks";
  const isIranStock = category === "iranStocks" || category === "iranLeveraged";
  const isIranGold = category === "goldFunds" || category === "iranSilver";
  const isIranFixed = category === "iranFixedIncome";
  const isIran = isIranStock || isIranGold || isIranFixed;
  const isBrent = id === "brent";
  const isCme = ["gold", "silver", "copper", "wti"].includes(id);
  const isBond = id === "bond2" || id === "bond10" || id === "bond30";
  // Crypto is continuously traded. Treasury yields follow the US cash bond session.
  if (!isStock && !isBrent && !isCme && !isIran && !isBond) return null;
  const zone = isIran ? TEHRAN : isBrent ? LONDON : NY;
  const day = localDay(now, zone);
  const sessions: { start: number; end: number }[] = [];
  for (let offset = -1; offset <= 10; offset++) {
    const d = day + offset * DAY;
    const weekday = new Date(d).getUTCDay();
    const key = dateKey(d);
    if (isIran) {
      if (IRAN_HOLIDAYS.has(key) || weekday === 5 || (weekday === 4 && (!isIranGold || key < "2026-10-01"))) continue;
      // Regular continuous sessions, not pre-opening or special closing auction.
      // From 8 Dey 1405 (29 Dec 2026), stocks and equity ETFs close at 13:00.
      // Commodity gold and silver funds: 12–18, Thursday 12–15 since 9 Mehr 1405.
      // Fixed-income ETFs: 08:30–18:00 Saturday–Wednesday.
      const start = isIranGold ? 12 * 60 : isIranFixed ? 8 * 60 + 30 : 9 * 60;
      const end = isIranGold || isIranFixed ? (isIranGold && weekday === 4 ? 15 : 18) * 60 : (key >= "2026-12-29" ? 13 * 60 : 12 * 60 + 30);
      sessions.push({ start: at(d, start, zone), end: at(d, end, zone) });
    } else if (isStock) {
      if (weekday === 0 || weekday === 6 || HOLIDAYS.has(key)) continue;
      sessions.push({ start: at(d, 9 * 60 + 30, zone), end: at(d, (EARLY.has(key) ? 13 : 16) * 60, zone) });
    } else if (isBond) {
      // US cash Treasury market: weekdays 08:00–17:00 New York, using the NYSE holiday calendar.
      if (weekday === 0 || weekday === 6 || HOLIDAYS.has(key)) continue;
      sessions.push({ start: at(d, 8 * 60, zone), end: at(d, (EARLY.has(key) ? 14 : 17) * 60, zone) });
    } else if (isBrent) {
      // Monday's ICE session starts Sunday night; holidays belong to the Monday trade date.
      if (weekday === 0 || weekday === 6 || COMMODITY_CLOSURES.has(key)) continue;
      sessions.push({
        start: weekday === 1 ? at(d - DAY, 23 * 60, zone) : at(d, 60, zone),
        end: at(d, ICE_EARLY_CLOSE[key] ?? 23 * 60, zone),
      });
    } else if (weekday >= 1 && weekday <= 5) {
      // CME Globex, also used as an estimate for global spot metals.
      // Skipping a holiday trade date also skips its previous evening's opening.
      if (COMMODITY_CLOSURES.has(key)) continue;
      sessions.push({
        start: at(d - DAY, 18 * 60, zone),
        end: at(d, CME_EARLY_CLOSE[key] ?? 17 * 60, zone),
      });
    }
  }
  const active = sessions.find((session) => now >= session.start && now < session.end);
  const next = sessions.find((session) => session.start > now);
  const open = Boolean(active);
  const nextOpen = next?.start ?? null;
  const todayOpen = sessions.find((session) => localDay(session.start, TEHRAN) === localDay(now, TEHRAN))?.start ?? null;
  const year = new Date(day).getUTCFullYear();
  return { open, nextOpen, todayOpen, estimated: (!isStock && !isBond) || year < 2026 || year > 2028, sessionStart: (active ?? next)?.start ?? null, sessionEnd: (active ?? next)?.end ?? null };
}

export function formatMarketOpening(timestamp: number, locale: "fa" | "en", now = Date.now(), alwaysShowDay = false) {
  const sameDay = localDay(timestamp, TEHRAN) === localDay(now, TEHRAN);
  return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", {
    timeZone: TEHRAN,
    ...(sameDay && !alwaysShowDay ? {} : { weekday: "long", month: "short", day: "numeric" }),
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
