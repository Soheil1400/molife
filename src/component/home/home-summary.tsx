import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { GoalProgress } from "@/component/goal-progress";
import { PrivacyToggle } from "@/component/privacy-toggle";
import { BANK_BALANCE_MASK } from "@/utils/bank-accounts";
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
  hidden = false,
  showPrivacyToggle = false,
}: {
  totalAssets: number;
  income: number;
  expense: number;
  locale: Locale;
  dict: Dictionary;
  goalAmount?: number | null;
  hidden?: boolean;
  showPrivacyToggle?: boolean;
}) {
  const money = (value: number) => (hidden ? BANK_BALANCE_MASK : formatToman(value, locale));
  return (
    <section className="card mb-4 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="muted text-sm">{dict.assets}</p>
        {showPrivacyToggle ? <PrivacyToggle /> : null}
      </div>
      <p className="mt-2 text-xl font-bold">{money(totalAssets)}</p>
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
          <p className="font-semibold text-income">{money(income)}</p>
        </div>
        <div className="rounded-lg bg-bg p-3">
          <div className="mb-2 flex items-center gap-2 text-danger">
            <ArrowUpRight size={16} />
            <span className="text-xs">{dict.monthExpense}</span>
          </div>
          <p className="font-semibold text-danger">{money(expense)}</p>
        </div>
      </div>
    </section>
  );
}
