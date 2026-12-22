import type { BuyCurrency } from "@/model/asset";
import type { MarketQuote } from "@/model/market";

export type { BuyCurrency };

const USD_ASSET_TYPES = new Set([
  "gold_global",
  "btc",
  "eth",
  "nvda",
  "ant",
  "googl",
]);

export function assetBuyCurrency(type: string): BuyCurrency | null {
  if (type === "cash" || type === "other") return null;
  if (USD_ASSET_TYPES.has(type)) return "usd";
  return "toman";
}

export function costAssetInToman(
  type: string,
  quantity: number,
  buyPrice: number | null | undefined,
  quotes: Record<string, MarketQuote | undefined>,
) {
  if (buyPrice == null || !Number.isFinite(buyPrice) || buyPrice <= 0) return null;
  const currency = assetBuyCurrency(type);
  if (!currency) return null;
  if (currency === "usd") {
    const usdt = quotes.usdt?.price ?? 0;
    if (!usdt) return null;
    return quantity * buyPrice * usdt;
  }
  return quantity * buyPrice;
}

export function parseBuyPrice(value: unknown) {
  if (value === "" || value == null) return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) return Number.NaN;
  return number;
}
