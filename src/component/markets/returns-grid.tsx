"use client";

import { Skeleton } from "@/component/skeleton";
import { formatPercent } from "@/utils/format";
import type { Locale } from "@/model/constants";
import type { MarketReturns } from "@/model/market";

export function ReturnsGrid({
  locale,
  monthLabel,
  quarterLabel,
  halfLabel,
  yearLabel,
  returnsState,
}: {
  locale: Locale;
  monthLabel: string;
  quarterLabel: string;
  halfLabel: string;
  yearLabel: string;
  returnsState: MarketReturns | "loading" | undefined;
}) {
  return (
    <div className="grid grid-cols-4 gap-2 text-center text-xs">
      {(
        [
          [monthLabel, returnsState === "loading" ? undefined : returnsState?.month],
          [quarterLabel, returnsState === "loading" ? undefined : returnsState?.quarter],
          [halfLabel, returnsState === "loading" ? undefined : returnsState?.half],
          [yearLabel, returnsState === "loading" ? undefined : returnsState?.year],
        ] as Array<[string, number | null | undefined]>
      ).map(([period, value]) => (
        <div key={period} className="rounded-lg bg-bg px-1 py-2">
          <p className="font-bold">{period}</p>
          {returnsState === "loading" || returnsState == null ? (
            <Skeleton className="mx-auto mt-1 h-3 w-10" />
          ) : (
            <p
              className={`mt-1 font-semibold ${
                value == null ? "muted" : value >= 0 ? "text-income" : "text-danger"
              }`}
            >
              {value == null ? "—" : formatPercent(value, locale)}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
