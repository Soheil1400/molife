import { quoteIdForAsset } from "@/utils/assets";
import type { BuyCurrency } from "@/model/asset";
import type { MarketQuote, MarketUnit } from "@/model/market";

export type { BuyCurrency };

const USD_ASSET_TYPES = new Set([
  "gold_global",
  "btc",
  "eth",
  "nvda",
  "ant",
  "googl",
]);

export function assetBuyCurrency(
  type: string,
  unit?: MarketUnit | null,
): BuyCurrency | null {
  if (type === "cash" || type === "other") return null;
  if (type === "gold_global" || unit === "usd") return "usd";
  if (unit === "toman") return "toman";
  if (USD_ASSET_TYPES.has(type)) return "usd";
  return "toman";
}

export function costAssetInToman(
  type: string,
  quantity: number,
  buyPrice: number | null | undefined,
  quotes: Record<string, MarketQuote | undefined>,
  unit?: MarketUnit | null,
) {
  if (buyPrice == null || !Number.isFinite(buyPrice) || buyPrice <= 0) return null;
  const currency = assetBuyCurrency(type, unit);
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

function pricedQuote(
  quotes: Record<string, MarketQuote | undefined>,
  id: string,
) {
  const quote = quotes[id];
  return quote && Number.isFinite(quote.price) && quote.price > 0 ? quote : undefined;
}

export function assetValuationInToman(
  type: string,
  quantity: number,
  quotes: Record<string, MarketQuote | undefined>,
  manualValue?: number | null,
) {
  if (type === "cash") return { value: quantity, priceUnavailable: false };
  if (type === "other") return { value: manualValue ?? 0, priceUnavailable: false };

  const primary = pricedQuote(quotes, quoteIdForAsset(type));
  const alternative = type === "gold18" ? pricedQuote(quotes, "wallgold") : undefined;
  const quote = primary && !primary.stale ? primary
    : alternative && !alternative.stale ? alternative
    : primary ?? alternative;
  if (!quote) return { value: 0, priceUnavailable: true };

  if (quote.unit === "usd" || type === "gold_global") {
    const usdt = pricedQuote(quotes, "usdt");
    if (!usdt || usdt.unit !== "toman") return { value: 0, priceUnavailable: true };
    return { value: quantity * quote.price * usdt.price, priceUnavailable: quote.stale || usdt.stale };
  }
  if (quote.unit === "toman") {
    return { value: quantity * quote.price, priceUnavailable: quote.stale };
  }
  return { value: 0, priceUnavailable: true };
}

export function valueAssetInToman(
  type: string,
  quantity: number,
  quotes: Record<string, MarketQuote | undefined>,
  manualValue?: number | null,
) {
  return assetValuationInToman(type, quantity, quotes, manualValue).value;
}
