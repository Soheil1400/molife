"use client";

import { BankIcon } from "@/component/bank-icon";
import { TrashButton } from "@/component/action-icons";
import { PaymentStatusAmounts } from "@/component/payment-status-amounts";
import { formatPlainNumber, formatToman } from "@/utils/format";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { LoanStatusSummary } from "@/model/loan";

export function LoanStatusDrawer({
  visible,
  locale,
  dict,
  summary,
  bankLabel,
  onClose,
  onDelete,
}: {
  visible: boolean;
  locale: Locale;
  dict: Dictionary;
  summary: LoanStatusSummary;
  bankLabel: (id: string) => string;
  onClose: () => void;
  onDelete: (loanPlanId: string) => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button
        type="button"
        className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        aria-label={dict.cancel}
        onClick={onClose}
      />
      <div
        className={`relative max-h-[88dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <p className="text-base font-bold">{dict.loanStatus}</p>
        <div className="mt-4 rounded-2xl bg-bg px-4 py-3">
          <p className="muted text-[11px] leading-4">{dict.loanBorrowedTotal}</p>
          <p className="mt-1 text-lg font-bold">{formatToman(summary.borrowed, locale)}</p>
          <PaymentStatusAmounts paid={summary.paid} remaining={summary.remaining} locale={locale} dict={dict} boxed />
        </div>
        <div className="mt-4 space-y-3">
          {summary.items.map((item) => (
            <div key={item.id} className="rounded-2xl bg-bg px-3 py-3">
              <div className="flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-3">
                  <BankIcon bank={item.bank} size={36} />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{bankLabel(item.bank)}</span>
                    <span className="muted text-[11px] leading-4">{formatToman(item.principal, locale)}</span>
                  </span>
                </span>
                <TrashButton
                  className="flex h-10 w-10 items-center justify-center text-danger"
                  aria-label={dict.delete}
                  onClick={() => onDelete(item.id)}
                />
              </div>
              <PaymentStatusAmounts paid={item.paid} remaining={item.remaining} locale={locale} dict={dict} />
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="muted">{dict.loanProgress}</span>
                  <span className="font-semibold">
                    {formatPlainNumber(item.progress, locale)}٪
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-card">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
