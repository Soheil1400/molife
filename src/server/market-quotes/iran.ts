import { getMarketCatalogMap } from "@/server/market-catalog";
import { TSETMC_INS_ID } from "@/server/tsetmc-iran";
import { shakhesbanTradingDetails, tsetmcTradingDetails } from "@/utils/iran-trading";
import { fetchJson } from "./shared";
import type { QuoteInput } from "./types";

export const GOLD_FUND_TICKERS: Record<string, string> = {
  gf_ayar: "عیار",
  gf_tala: "طلا",
  gf_kahroba: "کهربا",
  gf_mesghal: "مثقال",
  gf_ganj: "گنج",
  gf_gohar: "گوهر",
  gf_zarvan: "زروان",
  gf_javaher: "جواهر",
  gf_tabesh: "تابش",
  gf_raztoranj: "رز ترنج",
  gf_zar: "زر",
  gf_atash: "آتش",
  gf_derakhshan: "درخشان",
  gf_riton: "ریتون",
  gf_altun: "آلتون",
  gf_nab: "ناب",
  gf_zarfam: "زرفام",
  gf_jamtala: "جام طلا",
  gf_zomorod: "زمرد",
  gf_emerald: "امرالد",
  gf_nafis: "نفیس",
  gf_golda: "گلدا",
  gf_lian: "لیان",
  gf_zargar: "زرگر",
  gf_ghirat: "قیراط",
  gf_goldis: "گلدیس",
  gf_miras: "میراث",
  gf_rozgold: "رزگلد",
  gf_neginfars: "نگین فارس",
  gf_hira: "هیرا",
  gf_dorna: "درنا",
  gf_hamyan: "همیان",
  gf_mehrgold: "مهرگلد",
  gf_dafineh: "دفینه",
  gf_gholakgold: "قلک گلد",
  gf_taj: "تاج",
  gf_zariran: "زریران",
  gf_medal: "مدال",
};

const TSETMC_MARKET_WATCH =
  "https://cdn.tsetmc.com/api/ClosingPrice/GetMarketWatch?market=0&industrialGroup=&paperTypes%5B0%5D=1&paperTypes%5B1%5D=2&paperTypes%5B2%5D=3&paperTypes%5B3%5D=4&paperTypes%5B4%5D=5&paperTypes%5B5%5D=6&paperTypes%5B6%5D=7&paperTypes%5B7%5D=8&paperTypes%5B8%5D=9&showTraded=false&withBestLimits=false&hEven=0&RefID=0";

function normalizeFa(value: unknown) {
  return String(value ?? "")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();
}

function rialToToman(value: unknown) {
  const rial = Number(value);
  return Number.isFinite(rial) && rial > 0 ? rial / 10 : null;
}

const CHROME_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const TSETMC_TIMEOUT_MS = 6500;

const TSETMC_DOWN_TTL_MS = 5 * 60 * 1000;

const SHAKHESBAN_BOARD_LIMIT = 300;

let goldFundCache: { at: number; data: Record<string, QuoteInput> } | null = null;

let tsetmcDownUntil = 0;

async function iranTickersById() {
  const catalog = await getMarketCatalogMap();
  const tickers: Record<string, string> = { ...GOLD_FUND_TICKERS };
  for (const item of Object.values(catalog)) {
    if (
      item.category === "goldFunds" ||
      item.category === "iranStocks" ||
      item.category === "iranLeveraged" ||
      item.category === "iranSilver" ||
      item.category === "iranFixedIncome"
    ) {
      tickers[item.id] = normalizeFa(item.fa);
    }
  }
  return tickers;
}

let tsetmcWatchPending: Promise<Record<string, unknown>[]> | null = null;

export function loadTsetmcMarketWatchRows(): Promise<Record<string, unknown>[]> {
  // Share one market-wide request across equities, gold funds and active drawers.
  if (!tsetmcWatchPending) {
    tsetmcWatchPending = fetchJson(TSETMC_MARKET_WATCH, true, {
      "User-Agent": CHROME_UA,
      Referer: "https://www.tsetmc.com/",
    }, TSETMC_TIMEOUT_MS).then(payload => {
      const rows = payload?.marketwatch ?? payload?.marketWatch;
      const valid = Array.isArray(rows) ? rows.filter(row => row && typeof row === "object" && !Array.isArray(row)) as Record<string, unknown>[] : [];
      if (!valid.length) throw new Error("TSETMC market watch returned no rows");
      return valid;
    }).finally(() => { tsetmcWatchPending = null; });
  }
  return tsetmcWatchPending;
}

export function quoteFromTsetmc(row: Record<string, unknown> | undefined): QuoteInput | null {
  if (!row) return null;
  const iranTrading = tsetmcTradingDetails(row);
  const last = iranTrading.lastPrice ?? iranTrading.closingPrice;
  if (last == null) return null;
  const yesterday = rialToToman(row.py) ?? rialToToman(row.priceYesterday);
  return {
    price: last,
    changePercent: yesterday != null ? ((last - yesterday) / yesterday) * 100 : null,
    iranTrading,
    high: rialToToman(row.pmx) ?? rialToToman(row.priceMax),
    low: rialToToman(row.pmn) ?? rialToToman(row.priceMin),
  };
}

async function loadTsetmcIranQuotes() {
  const rows = await loadTsetmcMarketWatchRows();
  const byTicker = new Map<string, Record<string, unknown>>();
  const byInsId = new Map<string, Record<string, unknown>>();
  for (const row of rows) {
    const insId = String(row?.insID ?? "");
    if (insId) byInsId.set(insId, row);
    if (!insId.startsWith("IRTK")) continue;
    const ticker = normalizeFa(row?.lva);
    if (!ticker || /\d$/.test(ticker)) continue;
    byTicker.set(ticker, row);
  }
  const mapped: Record<string, QuoteInput> = {};
  const applyRow = (id: string, row: Record<string, unknown> | undefined) => {
    const quote = quoteFromTsetmc(row);
    if (quote) mapped[id] = quote;
  };
  for (const [id, ticker] of Object.entries(GOLD_FUND_TICKERS)) {
    applyRow(id, byTicker.get(ticker));
  }
  for (const [id, insId] of Object.entries(TSETMC_INS_ID)) {
    applyRow(id, byInsId.get(insId));
  }
  if (Object.keys(mapped).length === 0) {
    throw new Error("TSETMC market watch returned no Iran quotes");
  }
  return mapped;
}

export function quoteFromShakhesban(row: Record<string, unknown> | undefined): QuoteInput | null {
  if (!row) return null;
  const iranTrading = shakhesbanTradingDetails(row);
  const last = iranTrading.lastPrice ?? iranTrading.closingPrice;
  if (last == null) return null;
  const yesterday = rialToToman(row.yesterday_price);
  const changePct = Number(row.change_pct);
  const change =
    yesterday != null && yesterday !== 0
      ? ((last - yesterday) / yesterday) * 100
      : Number.isFinite(changePct)
        ? changePct * 100
        : null;
  return {
    price: last,
    changePercent: change,
    iranTrading,
    high: rialToToman(row.high_price),
    low: rialToToman(row.low_price),
  };
}

type ShakhesbanBoardRow = { quote?: Record<string, unknown> };

function readShakhesbanPage(payload: unknown): { rows: ShakhesbanBoardRow[]; total: number; received: number } {
  const outer = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
  const data = outer.data && typeof outer.data === "object" ? outer.data as Record<string, unknown> : {};
  const candidates = Array.isArray(payload) ? payload : outer.rows ?? data.rows ?? (Array.isArray(outer.data) ? outer.data : []);
  if (!Array.isArray(candidates)) return { rows: [], total: 0, received: 0 };
  const rows: ShakhesbanBoardRow[] = candidates.flatMap(raw => {
    if (!raw || typeof raw !== "object") return [];
    const entry = raw as Record<string, unknown>;
    const quote = entry.quote && typeof entry.quote === "object" ? entry.quote as Record<string, unknown> : entry;
    return typeof quote.symbol === "string" && quote.symbol.trim() ? [{ quote }] : [];
  });
  const pagination = outer.pagination && typeof outer.pagination === "object" ? outer.pagination as Record<string, unknown> : {};
  const total = Number(outer.total ?? data.total ?? pagination.total);
  return { rows, received: candidates.length, total: Number.isFinite(total) && total >= candidates.length ? total : candidates.length };
}

export async function loadShakhesbanBoard(slug: "stock" | "fund") {
  const headers = { "User-Agent": CHROME_UA, Referer: "https://www.shakhesban.com/" };
  const request = (offset: number) => fetchJson(
    `https://www.shakhesban.com/api/board?slug=${slug}&offset=${offset}&limit=${SHAKHESBAN_BOARD_LIMIT}`,
    false, headers, 8000,
  ).then(readShakhesbanPage);
  const first = await request(0);
  const rows = [...first.rows];
  if (!rows.length) throw new Error("Shakhesban returned an empty board");
  // Base offsets on the actual first page length, not the requested limit.
  // Some servers cap the limit and a single failed page must not discard the rest.
  const offsets: number[] = [];
  for (let offset = first.received; offset < Math.min(first.total, 4000) && offsets.length < 24; offset += first.received) offsets.push(offset);
  for (let index = 0; index < offsets.length; index += 6) {
    const pages = await Promise.allSettled(offsets.slice(index, index + 6).map(request));
    for (const page of pages) if (page.status === "fulfilled") rows.push(...page.value.rows);
  }
  return rows;
}

async function loadShakhesbanIranQuotes() {
  const [stocks, funds] = await Promise.allSettled([
    loadShakhesbanBoard("stock"),
    loadShakhesbanBoard("fund"),
  ]);
  const byTicker = new Map<string, Record<string, unknown>>();
  for (const row of [...(stocks.status === "fulfilled" ? stocks.value : []), ...(funds.status === "fulfilled" ? funds.value : [])]) {
    const ticker = normalizeFa(row?.quote?.symbol);
    if (!ticker || !row.quote) continue;
    byTicker.set(ticker, row.quote);
  }
  const tickers = await iranTickersById();
  const mapped: Record<string, QuoteInput> = {};
  for (const [id, ticker] of Object.entries(tickers)) {
    const quote = quoteFromShakhesban(byTicker.get(ticker));
    if (quote) mapped[id] = quote;
  }
  if (Object.keys(mapped).length === 0) {
    throw new Error("Shakhesban returned no Iran quotes");
  }
  return mapped;
}

export async function loadGoldFundQuotes(ids: string[]) {
  if (goldFundCache && Date.now() - goldFundCache.at < 2000) {
    const missingCached = ids.filter((id) => !goldFundCache?.data[id]);
    if (missingCached.length === 0) return goldFundCache.data;
  }
  const mapped: Record<string, QuoteInput> = {};
  if (Date.now() >= tsetmcDownUntil) {
    try {
      Object.assign(mapped, await loadTsetmcIranQuotes());
      tsetmcDownUntil = 0;
    } catch {
      tsetmcDownUntil = Date.now() + TSETMC_DOWN_TTL_MS;
    }
  }
  const missing = ids.filter((id) => !mapped[id]);
  if (missing.length > 0) {
    try {
      const fallback = await loadShakhesbanIranQuotes();
      for (const [id, quote] of Object.entries(fallback)) mapped[id] ??= quote;
    } catch {
      undefined;
    }
  }
  goldFundCache = { at: Date.now(), data: mapped };
  return mapped;
}
