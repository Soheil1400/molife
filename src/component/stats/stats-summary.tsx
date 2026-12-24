import { BanknoteArrowDown, BanknoteArrowUp, ChartPie } from "lucide-react";
import { formatToman } from "@/utils/format";
import { spentRatio } from "@/utils/stats";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { StatsResponse } from "@/model/query";

export function StatsSummary({
  stats,
  locale,
  dict,
  onOpenChart,
}: {
  stats: StatsResponse;
  locale: Locale;
  dict: Dictionary;
  onOpenChart?: () => void;
}) {
  const remaining = stats.income - stats.expense;
  const ratio = spentRatio(stats.income, stats.expense);

  return (
    <section className="card mb-4 p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="muted text-sm">{dict.remaining}</p>
        {onOpenChart ? <button type="button" className="card flex h-9 w-9 items-center justify-center"
          aria-label={locale === "fa" ? "نمودار آمار" : "Statistics chart"} aria-haspopup="dialog" onClick={onOpenChart}>
          <ChartPie size={19} />
        </button> : null}
      </div>
      <p className={`mt-1 text-3xl font-bold ${remaining >= 0 ? "text-income" : "text-danger"}`}>
        {formatToman(remaining, locale)}
      </p>
      <div className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-bg">
        <div
          className="h-full rounded-full bg-accent"
          style={{ width: `${Math.round(ratio * 100)}%` }}
        />
      </div>
      <div className="mt-3 flex items-center justify-between text-xs">
        <p className="flex items-center gap-1.5 font-semibold text-danger">
          <BanknoteArrowUp size={14} />
          {dict.spent}: {formatToman(stats.expense, locale)}
        </p>
        <p className="flex items-center gap-1.5 font-semibold text-income">
          <BanknoteArrowDown size={14} />
          {dict.income}: {formatToman(stats.income, locale)}
        </p>
      </div>
    </section>
  );
}
