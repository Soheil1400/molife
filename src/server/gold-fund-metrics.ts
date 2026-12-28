import type { GoldFundMetrics } from "@/model/gold-fund-metrics";
import { loadShakhesbanBoard } from "@/server/markets";
import { formatJalali } from "@/utils/jalali";
import { normalizeMarketSearch } from "@/utils/market-catalog";

const API = "https://api.fundbase.ir/rest/v1/";

function symbolKey(symbol: string) {
  return normalizeMarketSearch(symbol).replace(/[\s\u200c]/g, "");
}

function finiteNumber(value: unknown) {
  if (typeof value !== "number" && (typeof value !== "string" || !value.trim())) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

type PremiumRow = { symbol?: string; price_bubble?: unknown; date?: string; jalali_date?: string };
type DollarRow = { symbol?: string; dollarbase_price?: unknown };

export function selectGoldFundMetrics(
  symbol: string,
  premiums: readonly PremiumRow[],
  dollars: readonly DollarRow[],
): GoldFundMetrics {
  const key = symbolKey(symbol);
  const premium = premiums.find((row) =>
    symbolKey(row.symbol ?? "") === key &&
    finiteNumber(row.price_bubble) !== null &&
    /^\d{4}-\d{2}-\d{2}$/.test(row.date ?? ""),
  );

  const positiveDollar = (row: DollarRow) => (finiteNumber(row.dollarbase_price) ?? 0) > 0;
  const fundDollar = dollars.find((row) => symbolKey(row.symbol ?? "") === key && positiveDollar(row));
  const groupDollar = dollars.find((row) => symbolKey(row.symbol ?? "") === "صندوقهایطلا" && positiveDollar(row));
  const dollar = fundDollar ?? groupDollar;

  return {
    premium: premium ? {
      percent: Number(premium.price_bubble),
      source: "fundbase",
      date: premium.date!,
      jalaliDate: /^\d{4}\/\d{2}\/\d{2}$/.test(premium.jalali_date ?? "") ? premium.jalali_date! : null,
    } : null,
    impliedDollar: dollar ? {
      toman: Number(dollar.dollarbase_price),
      scope: fundDollar ? "fund" : "group",
    } : null,
  };
}

async function fetchRows<T>(path: string, search: Record<string, string>): Promise<T[]> {
  const url = new URL(path, API);
  url.search = new URLSearchParams(search).toString();
  const response = await fetch(url, {
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(6000),
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`Fundbase request failed: ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error("Invalid Fundbase response");
  return data;
}

export async function getGoldFundMetrics(symbol: string) {
  const [premiums, dollars] = await Promise.allSettled([
    fetchRows<PremiumRow>("gold_fund_data", {
      select: "symbol,price_bubble,date,jalali_date",
      price_bubble: "not.is.null",
      order: "date.desc,symbol.asc",
      limit: "250",
    }),
    fetchRows<DollarRow>("dollarbase_bubble", {
      select: "symbol,dollarbase_price",
      dollarbase_price: "gt.0",
      order: "last_update.desc.nullslast",
      limit: "100",
    }),
  ]);

  const metrics = selectGoldFundMetrics(
    symbol,
    premiums.status === "fulfilled" ? premiums.value : [],
    dollars.status === "fulfilled" ? dollars.value : [],
  );
  if (!metrics.premium) {
    const rows = await loadShakhesbanBoard("fund").catch(() => []);
    metrics.premium = premiumFromShakhesban(symbol, rows);
  }
  return metrics;
}

// Silver funds have their own redemption NAV; do not use gold-fund implied dollar rates.
export async function getSilverFundMetrics(symbol: string): Promise<GoldFundMetrics> {
  const rows = await loadShakhesbanBoard("fund").catch(() => []);
  return { premium: premiumFromShakhesban(symbol, rows), impliedDollar: null };
}

export function premiumFromShakhesban(
  symbol: string,
  rows: Awaited<ReturnType<typeof loadShakhesbanBoard>>,
): GoldFundMetrics["premium"] {
  const key = symbolKey(symbol);
  for (const { quote } of rows) {
    if (!quote || typeof quote.symbol !== "string" || symbolKey(quote.symbol) !== key) continue;
    const nav = finiteNumber(quote.nav);
    const close = finiteNumber(quote.final_price);
    const date = quote.final_date;
    if (nav == null || close == null || nav <= 0 || close <= 0 ||
        typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
    const closeDate = new Date(`${date}T12:00:00Z`);
    if (!Number.isFinite(closeDate.getTime())) continue;
    // The board labels nav as redemption NAV. Both inputs are in rials per unit.
    return {
      percent: (close - nav) / nav * 100,
      date,
      jalaliDate: formatJalali(closeDate),
      source: "shakhesban",
    };
  }
  return null;
}
