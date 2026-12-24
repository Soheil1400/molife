import type {
  EconomicCalendarEvent,
  EconomicCalendarResponse,
  EconomicCalendarValue,
} from "@/model/economic-calendar";

const CACHE_TTL_MS = 15 * 60 * 1000;
const SOURCE = "https://economic-calendar.tradingview.com/events";

const TITLE_FA: Record<string, string> = {
  "Inflation Rate YoY": "نرخ تورم سالانه (CPI)",
  "Inflation Rate MoM": "نرخ تورم ماهانه (CPI)",
  "Core Inflation Rate YoY": "تورم هسته سالانه",
  "Core Inflation Rate MoM": "تورم هسته ماهانه",
  "Non Farm Payrolls": "اشتغال غیرکشاورزی (NFP)",
  "Unemployment Rate": "نرخ بیکاری",
  "Interest Rate": "نرخ بهره فدرال رزرو",
  "GDP Growth Rate QoQ Adv": "رشد تولید ناخالص داخلی (اولیه)",
  "GDP Growth Rate QoQ Prel": "رشد تولید ناخالص داخلی (تجدیدنظر)",
  "GDP Growth Rate QoQ Final": "رشد تولید ناخالص داخلی (نهایی)",
  "PPI MoM": "شاخص قیمت تولیدکننده ماهانه",
  "Core PPI MoM": "شاخص قیمت تولیدکننده هسته ماهانه",
  "Retail Sales MoM": "خرده‌فروشی ماهانه",
  "ISM Manufacturing PMI": "شاخص مدیران خرید تولیدی",
  "ISM Services PMI": "شاخص مدیران خرید خدمات",
  "Core PCE Price Index MoM": "شاخص PCE هسته ماهانه",
  "Core PCE Price Index YoY": "شاخص PCE هسته سالانه",
  "PCE Price Index YoY": "شاخص PCE سالانه",
  "ADP Employment Change": "اشتغال ADP",
  "Initial Jobless Claims": "مدعیان بیمه بیکاری",
  "JOLTs Job Openings": "فرصت‌های شغلی JOLTS",
  "Michigan Consumer Sentiment Prel": "اعتماد مصرف‌کننده میشیگان (اولیه)",
  "Michigan Consumer Sentiment Final": "اعتماد مصرف‌کننده میشیگان (نهایی)",
  "FOMC Minutes": "صورتجلسه FOMC",
  "Fed Chair Powell Speaks": "سخنرانی رئیس فدرال رزرو",
  "Average Hourly Earnings MoM": "دستمزد ساعتی ماهانه",
  "Average Hourly Earnings YoY": "دستمزد ساعتی سالانه",
  "Durable Goods Orders MoM": "سفارش کالاهای بادوام ماهانه",
};

const IMPORTANT_TITLES = new Set([
  ...Object.keys(TITLE_FA),
]);

type TradingViewEvent = {
  id?: unknown;
  title?: unknown;
  period?: unknown;
  date?: unknown;
  importance?: unknown;
  actual?: unknown;
  forecast?: unknown;
  previous?: unknown;
  unit?: unknown;
  scale?: unknown;
};

let cache: { key: string; at: number; value: EconomicCalendarResponse } | null = null;

function asNumber(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function asText(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function toValue(
  raw: unknown,
  unit: string | null,
  scale: string | null,
): EconomicCalendarValue | null {
  const value = asNumber(raw);
  if (value == null) return null;
  return { value, unit, scale };
}

const TEHRAN = "Asia/Tehran";

function tehranParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TEHRAN,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return {
    year: read("year"),
    month: read("month"),
    day: read("day"),
    hour: read("hour"),
    minute: read("minute"),
    second: read("second"),
  };
}

function tehranLocalToUtc(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0,
) {
  let utc = Date.UTC(year, month - 1, day, hour, minute, second);
  for (let i = 0; i < 4; i += 1) {
    const parts = tehranParts(new Date(utc));
    const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    const wanted = Date.UTC(year, month - 1, day, hour, minute, second);
    const delta = wanted - asUtc;
    if (delta === 0) break;
    utc += delta;
  }
  return new Date(utc);
}

export function monthBounds(now = new Date()) {
  const { year, month } = tehranParts(now);
  const start = tehranLocalToUtc(year, month, 1);
  const next = month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };
  const end = new Date(tehranLocalToUtc(next.year, next.month, 1).getTime() - 1000);
  const key = `${year}-${String(month).padStart(2, "0")}`;
  return { start, end, key };
}

export function eventInMonth(at: string, key: string) {
  const { year, month } = tehranParts(new Date(at));
  return `${year}-${String(month).padStart(2, "0")}` === key;
}

export function isImportantUsEvent(title: string, _importance?: number) {
  return IMPORTANT_TITLES.has(title);
}

export function parseEconomicCalendar(payload: unknown): EconomicCalendarEvent[] {
  const rows = Array.isArray((payload as { result?: unknown })?.result)
    ? ((payload as { result: TradingViewEvent[] }).result)
    : [];
  const events: EconomicCalendarEvent[] = [];
  for (const row of rows) {
    const title = asText(row.title);
    const at = asText(row.date);
    const importance = asNumber(row.importance) ?? -1;
    if (!title || !at || !Number.isFinite(Date.parse(at))) continue;
    if (!isImportantUsEvent(title, importance)) continue;
    const unit = asText(row.unit);
    const scale = asText(row.scale);
    events.push({
      id: String(row.id ?? `${title}-${at}`),
      title,
      titleFa: TITLE_FA[title] ?? title,
      period: asText(row.period),
      at: new Date(at).toISOString(),
      importance,
      previous: toValue(row.previous, unit, scale),
      forecast: toValue(row.forecast, unit, scale),
      actual: toValue(row.actual, unit, scale),
    });
  }
  return events.sort((left, right) => Date.parse(left.at) - Date.parse(right.at));
}

async function fetchMonth(start: Date, end: Date) {
  const url = `${SOURCE}?from=${encodeURIComponent(start.toISOString())}&to=${encodeURIComponent(end.toISOString())}&countries=US`;
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
    headers: {
      Accept: "application/json",
      Origin: "https://www.tradingview.com",
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    },
  });
  if (!response.ok) throw new Error(`Economic calendar request failed: ${response.status}`);
  return response.json();
}

function cacheAwaitingRelease(events: EconomicCalendarEvent[], now: Date) {
  const ts = now.getTime();
  return events.some((event) => {
    if (event.actual != null) return false;
    const releasedAt = Date.parse(event.at);
    return Number.isFinite(releasedAt) && ts >= releasedAt && ts <= releasedAt + 3 * 60 * 1000;
  });
}

export async function getEconomicCalendar(now = new Date(), fresh = false): Promise<EconomicCalendarResponse> {
  const { start, end, key } = monthBounds(now);
  const cacheFresh = cache && cache.key === key && Date.now() - cache.at < CACHE_TTL_MS;
  if (!fresh && cacheFresh && cache && !cacheAwaitingRelease(cache.value.events, now)) return cache.value;
  const payload = await fetchMonth(
    new Date(start.getTime() - 86_400_000),
    new Date(end.getTime() + 86_400_000),
  );
  const value: EconomicCalendarResponse = {
    month: key,
    events: parseEconomicCalendar(payload).filter((event) => eventInMonth(event.at, key)),
    updatedAt: new Date().toISOString(),
  };
  cache = { key, at: Date.now(), value };
  return value;
}
