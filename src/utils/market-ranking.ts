import type { MarketReturns } from "@/model/market";
import type { MarketRange } from "@/utils/market-history";

export const MARKET_RANKING_BATCH_SIZE = 6;
export type MarketRankingRow = Pick<MarketReturns, "id" | MarketRange>;

export function rankMarketItems<T extends { id: string }>(
  items: readonly T[],
  returnsById: ReadonlyMap<string, MarketRankingRow>,
  range: MarketRange,
) {
  return [...items].sort((a, b) => {
    const left = returnsById.get(a.id)?.[range];
    const right = returnsById.get(b.id)?.[range];
    if (left == null) return right == null ? 0 : 1;
    if (right == null) return -1;
    return right - left;
  });
}
