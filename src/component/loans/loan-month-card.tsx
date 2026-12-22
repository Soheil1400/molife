"use client";

import { ChevronDown } from "lucide-react";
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
  openKeys,
  onToggle,
  onDelete,
}: {
  group: LoanMonthGroup;
  locale: Locale;
  dict: Dictionary;
  openKeys: string[];
  onToggle: (key: string) => void;
  onDelete: (loanPlanId: string) => void;
}) {
  const catalog = useLoanCatalog();
  return (
    <section className="card p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-semibold">
          {monthLabel(group.month, locale)} {formatPlainNumber(group.year, locale)}
        </h2>
        <p className="text-sm font-semibold text-ink">{formatToman(group.total, locale)}</p>
      </div>
      <div className="space-y-2">
        {group.banks.map((bankGroup) => {
          const openKey = `${group.key}-${bankGroup.bank}`;
          const open = openKeys.includes(openKey);
          return (
            <div key={openKey} className="rounded-2xl bg-bg">
              <button
                type="button"
                className="flex w-full items-center justify-between gap-3 px-3 py-3 text-start"
                onClick={() => onToggle(openKey)}
                aria-expanded={open}
              >
                <span className="flex items-center gap-3">
                  <BankIcon bank={bankGroup.bank} size={40} />
                  <span className="font-semibold">{catalog.bankLabel(bankGroup.bank, locale)}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-ink">
                    {formatToman(bankGroup.total, locale)}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`muted transition-transform ${open ? "rotate-180" : ""}`}
                  />
                </span>
              </button>
              {open ? (
                <div className="space-y-3 border-t border-line px-3 py-3">
                  {bankGroup.items.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium">
                          {dict.installmentOf} {formatPlainNumber(tx.installmentIndex ?? 1, locale)}
                        </p>
                        <p className="muted text-xs">
                          {formatPlainNumber(tx.jalaliDay, locale)} {monthLabel(tx.jalaliMonth, locale)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-ink">
                          {formatToman(tx.amount, locale)}
                        </p>
                        {tx.loanPlanId ? (
                          <button
                            type="button"
                            className="muted text-xs"
                            onClick={() => onDelete(tx.loanPlanId!)}
                          >
                            {dict.delete}
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
