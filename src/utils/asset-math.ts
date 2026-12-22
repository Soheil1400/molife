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
  return quote && quote.price > 0 ? quote : undefined;
}

export function valueAssetInToman(
  type: string,
  quantity: number,
  quotes: Record<string, MarketQuote | undefined>,
  manualValue?: number | null,
) {
  if (type === "cash") return quantity;
  if (type === "other") return manualValue ?? 0;

  const quoteId = quoteIdForAsset(type);
  let quote = pricedQuote(quotes, quoteId);
  if (!quote && type === "gold18") quote = pricedQuote(quotes, "wallgold");
  if (!quote) return 0;

  if (quote.unit === "usd" || type === "gold_global") {
    const usdt = quotes.usdt?.price ?? 0;
    if (!usdt) return 0;
    return quantity * quote.price * usdt;
  }
  if (quote.unit === "toman") return quantity * quote.price;
  return 0;
}
