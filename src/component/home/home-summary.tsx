import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { GoalProgress } from "@/component/goal-progress";
import { formatToman } from "@/utils/format";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";

export function HomeSummary({
  totalAssets,
  income,
  expense,
  locale,
  dict,
  goalAmount = null,
}: {
  totalAssets: number;
  income: number;
  expense: number;
  locale: Locale;
  dict: Dictionary;
  goalAmount?: number | null;
}) {
  return (
    <section className="card mb-4 p-5">
      <p className="muted text-sm">{dict.assets}</p>
      <p className="mt-2 text-3xl font-bold">{formatToman(totalAssets, locale)}</p>
      <GoalProgress
        current={totalAssets}
        goalAmount={goalAmount}
        locale={locale}
        dict={dict}
      />
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-bg p-3">
          <div className="mb-2 flex items-center gap-2 text-income">
            <ArrowDownLeft size={16} />
            <span className="text-xs">{dict.monthIncome}</span>
          </div>
          <p className="font-semibold text-income">{formatToman(income, locale)}</p>
        </div>
        <div className="rounded-lg bg-bg p-3">
          <div className="mb-2 flex items-center gap-2 text-danger">
            <ArrowUpRight size={16} />
            <span className="text-xs">{dict.monthExpense}</span>
          </div>
          <p className="font-semibold text-danger">{formatToman(expense, locale)}</p>
        </div>
      </div>
    </section>
  );
}
