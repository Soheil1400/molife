import type { IranTradingDetails, MarketQuote } from "@/model/market";
import { toLatinDigits } from "@/utils/format";

// Distinguish missing data (including empty strings) from genuine zero turnover.
function numberOrNull(value: unknown): number | null {
  if (typeof value !== "number" && typeof value !== "string") return null;
  const normalized = typeof value === "string"
    ? toLatinDigits(value).trim().replace(/[٬,]/g, "").replace(/٫/g, ".").replace(/−/g, "-")
    : value;
  if (normalized === "") return null;
  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
}

function firstValue(values: unknown[], valid: (number: number) => boolean): number | null {
  for (const raw of values) {
    const number = numberOrNull(raw);
    if (number != null && valid(number)) return number;
  }
  return null;
}

function price(...values: unknown[]) {
  const rial = firstValue(values, n => n > 0);
  return rial == null ? null : rial / 10;
}

function volume(...values: unknown[]) {
  return firstValue(values, n => n > 0) ?? firstValue(values, n => n === 0);
}

function turnover(...values: unknown[]) {
  const rial = volume(...values);
  return rial == null ? null : rial / 10;
}

function peFromQuote(reported: unknown[], closingPrice: number | null, earnings: unknown[]): number | null {
  const pe = firstValue(reported, n => n !== 0);
  if (pe != null) return pe;
  const epsRial = firstValue(earnings, n => n !== 0);
  if (closingPrice == null || epsRial == null) return null;
  const ratio = closingPrice * 10 / epsRial;
  return Number.isFinite(ratio) ? ratio : null;
}

export function tsetmcTradingDetails(row: Record<string, unknown>): IranTradingDetails {
  const closingPrice = price(row.pcl, row.pClosing, row.pc);
  return {
    lastPrice: price(row.pdv, row.pDrCotVal, row.pl),
    closingPrice,
    volume: volume(row.qTotTran5J, row.qtj),
    value: turnover(row.qTotCap, row.qtc),
    pe: peFromQuote([row.pe], closingPrice, [row.eps]),
  };
}

export function shakhesbanTradingDetails(row: Record<string, unknown>): IranTradingDetails {
  const closingPrice = price(row.final_price, row.closing_price, row.close_price);
  return {
    lastPrice: price(row.last_price),
    closingPrice,
    volume: volume(row.trade_volume, row.trades_volume, row.trading_volume, row.traded_volume, row.total_trade_volume, row.volume),
    value: turnover(row.trade_value, row.trades_value, row.trading_value, row.traded_value, row.total_trade_value, row.value),
    pe: peFromQuote([row.pe, row.p_e, row.pe_ratio, row.p_e_ratio, row.price_earnings_ratio], closingPrice, [row.eps]),
  };
}

// Preserve consistent snapshots: never mix turnover/closing data from different sessions.
export function preferredIranTradingQuote(board: MarketQuote | undefined, exchange: MarketQuote | undefined) {
  if (!exchange || exchange.stale) return board ?? exchange;
  if (!board || board.stale) return exchange;
  const completeness = (quote: MarketQuote) => Object.values(quote.iranTrading ?? {}).filter(value => value != null).length;
  return completeness(exchange) >= completeness(board) ? exchange : board;
}
