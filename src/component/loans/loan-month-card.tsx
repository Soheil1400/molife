"use client";

import { Check } from "lucide-react";
import { BankIcon } from "@/component/bank-icon";
import { useLoanCatalog } from "@/utils/use-loan-catalog";
import { formatPlainNumber, formatToman } from "@/utils/format";
import { isPastDue } from "@/utils/due-date";
import { monthLabel } from "@/utils/jalali";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { LoanMonthGroup } from "@/model/loan";

export function LoanMonthCard({
  group,
  locale,
  dict,
  compact = false,
  today,
  payingId,
  onPay,
}: {
  group: LoanMonthGroup;
  locale: Locale;
  dict: Dictionary;
  compact?: boolean;
  today?: { year: number; month: number; day: number } | null;
  payingId?: string | null;
  onPay?: (id: string) => void;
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
          bankGroup.items.map((tx) => {
            const overdue = !tx.loanPaidAt && today && isPastDue(tx, today);
            return (
              <div key={tx.id} className="space-y-2 rounded-2xl bg-bg px-3 py-3">
                <div className="flex items-center justify-between gap-2">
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
                {tx.loanPaidAt || onPay || overdue ? (
                  <div dir={locale === "fa" ? "rtl" : "ltr"} className="flex items-center justify-start gap-2">
                    {overdue ? (
                      <span className="rounded-full bg-danger/10 px-2 py-0.5 text-[10px] font-semibold text-danger">{dict.loanOverdue}</span>
                    ) : null}
                    {tx.loanPaidAt ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-income" style={{ marginInlineStart: "auto" }}>
                        {dict.loanPaid}<Check size={11} />
                      </span>
                    ) : onPay ? (
                      <button type="button" disabled={Boolean(payingId)} aria-busy={payingId === tx.id}
                        className="accent-btn inline-flex items-center gap-1 whitespace-nowrap disabled:opacity-50"
                        style={{ marginInlineStart: "auto", borderRadius: 6, minHeight: 24, padding: "3px 7px", fontSize: 11, lineHeight: "14px", fontWeight: 600 }}
                        onClick={() => onPay(tx.id)}>
                        {dict.loanMarkPaid}<Check size={11} />
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          }),
        )}
      </div>
    </section>
  );
}
