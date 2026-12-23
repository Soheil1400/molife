"use client";

import { BankIcon } from "@/component/bank-icon";
import { useLoanCatalog } from "@/utils/use-loan-catalog";
import { formatPlainNumber, formatToman } from "@/utils/format";
import { monthLabel } from "@/utils/jalali";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { LoanMonthGroup } from "@/model/loan";

export function LoanMonthCard({
  group,
  locale,
  dict,
  compact = false,
}: {
  group: LoanMonthGroup;
  locale: Locale;
  dict: Dictionary;
  compact?: boolean;
}) {
  const catalog = useLoanCatalog();
  return (
    <section className={`card p-5 ${compact ? "text-sm" : ""}`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-semibold">
          {monthLabel(group.month, locale)} {formatPlainNumber(group.year, locale)}
        </h2>
        <p className={`${compact ? "text-xs" : "text-sm"} font-semibold text-ink`}>{formatToman(group.total, locale)}</p>
      </div>
      <div className="space-y-2">
        {group.banks.flatMap((bankGroup) =>
          bankGroup.items.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between gap-2 rounded-2xl bg-bg px-3 py-3"
            >
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <BankIcon bank={bankGroup.bank} size={40} />
                <span className="font-semibold">{catalog.bankLabel(bankGroup.bank, locale)}</span>
                <span className="rounded-full bg-card px-2 py-0.5 text-[10px] font-semibold">
                  {dict.installmentOf} {formatPlainNumber(tx.installmentIndex ?? 1, locale)}
                </span>
                <span className="rounded-full bg-card px-2 py-0.5 text-[10px] font-semibold">
                  {formatPlainNumber(tx.jalaliDay, locale)} {monthLabel(tx.jalaliMonth, locale)}
                </span>
              </div>
              <p className={`shrink-0 font-semibold text-ink ${compact ? "text-[11px]" : "text-xs"}`}>
                {formatToman(tx.amount, locale)}
              </p>
            </div>
          )),
        )}
      </div>
    </section>
  );
}
