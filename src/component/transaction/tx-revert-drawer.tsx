"use client";

import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";

export function TxRevertDrawer({
  visible,
  locale,
  dict,
  pending,
  onClose,
  onConfirm,
}: {
  visible: boolean;
  locale: Locale;
  dict: Dictionary;
  pending: boolean;
  onClose: () => void;
  onConfirm: (refund: boolean) => void;
}) {
  const fa = locale === "fa";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button
        type="button"
        className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        aria-label={dict.cancel}
        onClick={onClose}
      />
      <div
        className={`relative w-full max-w-[430px] rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <p className="text-lg font-bold">
          {fa ? "بازگرداندن پرداخت" : "Revert payment"}
        </p>
        <p className="muted mt-2 text-sm leading-6">
          {fa
            ? "این پرداخت به حالت پرداخت‌نشده برمی‌گردد. آیا می‌خواهید مبلغ هزینه به حساب بانکی برگردانده شود؟"
            : "This payment will be reverted to unpaid. Do you want to refund the expense back to the linked bank account?"}
        </p>
        <div className="mt-5 space-y-2">
          <button
            type="button"
            disabled={pending}
            className="accent-btn w-full rounded-lg py-3 font-semibold disabled:opacity-50"
            onClick={() => onConfirm(true)}
          >
            {fa ? "بله، مبلغ به حساب برگردد" : "Yes, refund to account"}
          </button>
          <button
            type="button"
            disabled={pending}
            className="w-full rounded-lg border border-line bg-bg py-3 font-semibold text-ink disabled:opacity-50"
            onClick={() => onConfirm(false)}
          >
            {fa ? "خیر، بدون بازگشت مبلغ" : "No, revert without refund"}
          </button>
          <button
            type="button"
            disabled={pending}
            className="w-full rounded-lg py-2.5 text-sm font-semibold muted disabled:opacity-50"
            onClick={onClose}
          >
            {dict.cancel}
          </button>
        </div>
      </div>
    </div>
  );
}
