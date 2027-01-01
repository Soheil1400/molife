"use client";

import { MarketCategoryIcon } from "@/component/markets/market-category-icon";
import type { Locale } from "@/model/constants";
import { toLocaleDigits } from "@/utils/format";
import { IRAN_MARKET_GROUPS, type IranMarketGroupId } from "@/utils/iran-market-groups";

export function IranMarketHub({
  locale,
  counts,
  onSelect,
  groups = IRAN_MARKET_GROUPS,
}: {
  locale: Locale;
  counts: Record<IranMarketGroupId, number>;
  onSelect: (id: IranMarketGroupId) => void;
  groups?: readonly (typeof IRAN_MARKET_GROUPS)[number][];
}) {
  return (
    <div className="space-y-3">
      {groups.map((group) => {
        const count = counts[group.id] ?? 0;
        return (
          <button
            key={group.id}
            type="button"
            onClick={() => onSelect(group.id)}
            className="card flex w-full items-center gap-3 p-4 text-start"
          >
            <MarketCategoryIcon category={group.category} size={40} />
            <span className="min-w-0 flex-1 text-sm font-bold">{group[locale]}</span>
            <span className="shrink-0 rounded-full bg-bg px-2.5 py-1 text-xs font-semibold tabular-nums text-muted">
              {toLocaleDigits(String(count), locale)} {locale === "fa" ? "نماد" : count === 1 ? "symbol" : "symbols"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
