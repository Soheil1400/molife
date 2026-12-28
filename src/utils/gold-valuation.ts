import type { MarketQuote, MarketUnit } from "@/model/market";

const GRAMS_PER_TROY_OUNCE = 31.1034768;
// Nominal fine-gold weights, grams. Iranian market mesghal is 4.6083 g at 705 fineness.
// Central bank auction coin specification: 8.136 / 4.068 / 2.034 g, 900 fineness.
// References: TGJU gold chart (https://www.tgju.org/gold-chart);
// exchange-center spokesman, as reported by Nournews / ISNA (https://nournews.ir/fa/news/171531).
export const DOMESTIC_GOLD_FINE_GRAMS = {
  gold18: 0.75,
  gold24: 1,
  mesghal: 4.6083 * 0.705,
  emami: 8.136 * 0.9,
  bahar: 8.136 * 0.9,
  half: 4.068 * 0.9,
  quarter: 2.034 * 0.9,
} as const;

export type DomesticGoldId = keyof typeof DOMESTIC_GOLD_FINE_GRAMS;

export function isDomesticGold(id: string): id is DomesticGoldId {
  return Object.prototype.hasOwnProperty.call(DOMESTIC_GOLD_FINE_GRAMS, id);
}

function usablePrice(quote: MarketQuote | undefined, unit: MarketUnit) {
  if (!quote || quote.stale || quote.unit !== unit ||
      !Number.isFinite(quote.price) || quote.price <= 0) return null;
  return quote.price;
}

export function calculateDomesticGoldValuation(
  quote: MarketQuote | undefined,
  globalGold: MarketQuote | undefined,
  dollar: MarketQuote | undefined,
) {
  if (!quote || !isDomesticGold(quote.id) || globalGold?.id !== "gold") return null;
  return calculateMetalValuation(quote, globalGold, dollar, DOMESTIC_GOLD_FINE_GRAMS[quote.id]);
}

export function calculateDomesticSilverValuation(quote: MarketQuote | undefined, globalSilver: MarketQuote | undefined, dollar: MarketQuote | undefined) {
  if (quote?.id !== "silver999" || globalSilver?.id !== "silver") return null;
  return calculateMetalValuation(quote, globalSilver, dollar, 0.999);
}

function calculateMetalValuation(quote: MarketQuote, globalMetal: MarketQuote, dollar: MarketQuote | undefined, fineGrams: number) {
  if (dollar?.id !== "fx_usd") return null;
  const local = usablePrice(quote, "toman");
  const global = usablePrice(globalMetal, "usd");
  const dollarRate = usablePrice(dollar, "toman");
  if (local == null || global == null || dollarRate == null) return null;
  const metalUsd = global * fineGrams / GRAMS_PER_TROY_OUNCE;
  const fairPrice = metalUsd * dollarRate;
  const impliedDollar = local / metalUsd;
  const bubble = local - fairPrice;
  const bubblePercent = bubble / fairPrice * 100;
  if (![fairPrice, impliedDollar, bubble, bubblePercent].every(Number.isFinite)) return null;
  return { impliedDollar, bubble, bubblePercent, fairPrice };
}
