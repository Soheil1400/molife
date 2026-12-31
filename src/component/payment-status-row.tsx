"use client";

import { Banknote, Check } from "lucide-react";
import { formatPlainNumber } from "@/utils/format";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";

export function PaymentStatusRow({
  paid,
  overdueDays,
  remainingDays = 0,
  installmentLabel,
  dueDateLabel,
  paying,
  locale,
  dict,
  onPay,
}: {
  paid: boolean;
  overdueDays: number;
  remainingDays?: number;
  installmentLabel?: string;
  dueDateLabel?: string;
  paying?: boolean;
  locale: Locale;
  dict: Dictionary;
  onPay?: () => void;
}) {
  return (
    <div dir={locale === "fa" ? "rtl" : "ltr"} className="flex items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {paid ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-income">
            {dict.loanPaid}
            <Check size={11} />
          </span>
        ) : remainingDays > 0 ? (
          <span className="rounded-full bg-info/15 px-2 py-0.5 text-[10px] font-semibold text-info">
            {formatPlainNumber(remainingDays, locale)} {dict.loanDaysLeft}
          </span>
        ) : overdueDays > 0 ? (
          <span className="rounded-full bg-danger/10 px-2 py-0.5 text-[10px] font-semibold text-danger">
            {formatPlainNumber(overdueDays, locale)} {dict.loanOverdueDays}
          </span>
        ) : (
          <span className="rounded-full bg-warning/15 px-2 py-0.5 text-[10px] font-semibold text-warning">
            {dict.loanUnpaid}
          </span>
        )}
        {installmentLabel ? (
          <span className="rounded-full bg-card px-2 py-0.5 text-[10px] font-semibold">
            {installmentLabel}
          </span>
        ) : null}
        {dueDateLabel ? (
          <span className="rounded-full bg-muted/15 px-2 py-0.5 text-[10px] font-semibold text-muted">
            {dueDateLabel}
          </span>
        ) : null}
      </div>
      {!paid && onPay ? (
        <button
          type="button"
          disabled={Boolean(paying)}
          aria-busy={paying}
          className="accent-btn inline-flex items-center gap-1 whitespace-nowrap disabled:opacity-50"
          style={{ borderRadius: 6, minHeight: 24, padding: "3px 7px", fontSize: 11, lineHeight: "14px", fontWeight: 600 }}
          onClick={onPay}
        >
          {dict.loanMarkPaid}
          <Banknote size={12} />
        </button>
      ) : null}
    </div>
  );
}
