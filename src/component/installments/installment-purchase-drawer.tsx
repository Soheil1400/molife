"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, Check, Pencil, Trash2 } from "lucide-react";
import { ProviderIcon } from "@/component/provider-icon";
import { daysPastDue, daysUntilDue } from "@/utils/due-date";
import { formatGrouped, formatPlainNumber, formatToman, parseAmount } from "@/utils/format";
import { monthLabel } from "@/utils/jalali";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { InstallmentPlanRecord, JalaliDate } from "@/model/installment";
import type { InstallmentTx } from "@/model/query";

type DrawerMode = "details" | "edit" | "delete";

export function InstallmentPurchaseDrawer({
  visible,
  plan,
  transactions,
  today,
  locale,
  dict,
  saving,
  deleting,
  onClose,
  onEdit,
  onDelete,
}: {
  visible: boolean;
  plan: InstallmentPlanRecord;
  transactions: InstallmentTx[];
  today: JalaliDate | null;
  locale: Locale;
  dict: Dictionary;
  saving: boolean;
  deleting: boolean;
  onClose: () => void;
  onEdit: (payload: { name: string; totalAmount: number }) => void;
  onDelete: () => void;
}) {
  const fa = locale === "fa";
  const [mode, setMode] = useState<DrawerMode>("details");
  const [name, setName] = useState(plan.name);
  const [amount, setAmount] = useState(formatGrouped(plan.totalAmount, locale));
  const [error, setError] = useState("");

  const ordered = [...transactions].sort(
    (a, b) => (a.installmentIndex ?? 0) - (b.installmentIndex ?? 0),
  );
  const settled = ordered.length > 0 && ordered.every((tx) => Boolean(tx.installmentPaidAt));
  const providerName = dict[plan.provider as keyof typeof dict] ?? plan.provider;
  const totalAmount = ordered.reduce((sum, tx) => sum + tx.amount, 0) || plan.totalAmount;

  function openEdit() {
    setName(plan.name);
    setAmount(formatGrouped(totalAmount, locale));
    setError("");
    setMode("edit");
  }

  function openDeleteConfirm() {
    setError("");
    setMode("delete");
  }

  function backToDetails() {
    setError("");
    setMode("details");
  }

  function handleSave(event: FormEvent) {
    event.preventDefault();
    const trimmedName = name.trim();
    const parsedTotal = parseAmount(amount);
    if (!trimmedName || !Number.isSafeInteger(parsedTotal) || parsedTotal <= 0) {
      setError(dict.required);
      return;
    }
    setError("");
    onEdit({ name: trimmedName, totalAmount: parsedTotal });
    setMode("details");
  }

  const backIconClass = fa ? "" : "rotate-180";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button
        type="button"
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        aria-label={dict.cancel}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={plan.name}
        className={`relative max-h-[88dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />

        {mode === "details" ? (
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <ProviderIcon provider={plan.provider} size={40} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-base font-bold">{plan.name}</p>
                    {settled ? (
                      <span className="rounded-full bg-income/15 px-2 py-0.5 text-[10px] font-semibold text-income">
                        {fa ? "تسویه شد" : "Settled"}
                      </span>
                    ) : null}
                  </div>
                  <p className="muted text-xs">
                    {providerName} · {formatToman(totalAmount, locale)}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  aria-label={fa ? "ویرایش" : "Edit"}
                  onClick={openEdit}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-bg text-ink"
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  aria-label={dict.delete}
                  onClick={openDeleteConfirm}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-bg text-danger"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-bg px-3 py-2">
              {ordered.map((tx, index) => {
                const paid = Boolean(tx.installmentPaidAt);
                const isSingle = tx.installmentCount === 1 || tx.planType === "single";
                const overdueDays = !paid && today ? daysPastDue(tx, today) : 0;
                const remainingDays = !paid && today ? daysUntilDue(tx, today) : 0;
                const dueDateLabel = `${formatPlainNumber(tx.jalaliDay, locale)} ${monthLabel(tx.jalaliMonth, locale)}`;

                return (
                  <div key={tx.id}>
                    {index > 0 ? <div className="mx-3 my-2 h-px bg-line" aria-hidden="true" /> : null}
                    <div className="flex items-center justify-between gap-2 py-1.5">
                      <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                        <span className="shrink-0 rounded-full bg-card px-2 py-0.5 text-[11px] font-semibold">
                          {isSingle
                            ? dict.planSingle
                            : `${dict.installmentOf} ${formatPlainNumber(tx.installmentIndex ?? index + 1, locale)}`}
                        </span>
                        {paid ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-income/15 px-2 py-0.5 text-[10px] font-semibold text-income">
                            {fa ? "پرداخت شده" : dict.loanPaid}
                            <Check size={11} />
                          </span>
                        ) : (
                          <>
                            {remainingDays > 0 ? (
                              <span className="shrink-0 rounded-full bg-info/15 px-2 py-0.5 text-[10px] font-semibold text-info">
                                {formatPlainNumber(remainingDays, locale)} {dict.loanDaysLeft}
                              </span>
                            ) : overdueDays > 0 ? (
                              <span className="shrink-0 rounded-full bg-danger/10 px-2 py-0.5 text-[10px] font-semibold text-danger">
                                {formatPlainNumber(overdueDays, locale)} {dict.loanOverdueDays}
                              </span>
                            ) : (
                              <span className="shrink-0 rounded-full bg-warning/15 px-2 py-0.5 text-[10px] font-semibold text-warning">
                                {dict.loanUnpaid}
                              </span>
                            )}
                            <span className="shrink-0 rounded-full bg-muted/15 px-2 py-0.5 text-[10px] font-semibold text-muted">
                              {dueDateLabel}
                            </span>
                          </>
                        )}
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-ink">
                        {formatToman(tx.amount, locale)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {mode === "edit" ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={dict.back}
                onClick={backToDetails}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-bg text-ink"
              >
                <ArrowRight size={18} className={backIconClass} />
              </button>
              <p className="text-base font-bold">
                {fa ? "ویرایش خرید اقساطی" : "Edit installment purchase"}
              </p>
            </div>

            <div className="space-y-3 rounded-2xl bg-bg p-3">
              <div>
                <label className="muted mb-1 block text-[11px]" htmlFor="edit-installment-name">
                  {dict.txName}
                </label>
                <input
                  id="edit-installment-name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="w-full rounded-xl border border-line bg-card px-3 py-2 text-sm text-ink outline-none"
                />
              </div>
              <div>
                <label className="muted mb-1 block text-[11px]" htmlFor="edit-installment-amount">
                  {dict.amount}
                </label>
                <input
                  id="edit-installment-amount"
                  type="text"
                  inputMode="numeric"
                  value={amount}
                  onChange={(event) => {
                    const digits = parseAmount(event.target.value);
                    setAmount(digits > 0 ? formatGrouped(digits, locale) : "");
                  }}
                  className="w-full rounded-xl border border-line bg-card px-3 py-2 text-sm text-ink outline-none"
                />
              </div>
              <p className="muted text-[11px] leading-4">
                {fa
                  ? "اگر مبلغ تغییر کند، اختلاف اقساط پرداخت‌شده قبلی به‌طور خودکار به حساب برگردانده یا از آن کسر می‌شود."
                  : "If the amount changes, the difference for previously paid installments is automatically adjusted on the linked account."}
              </p>
              {error ? <p className="text-xs font-medium text-danger">{error}</p> : null}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={backToDetails}
                className="rounded-xl bg-bg px-4 py-2 text-xs font-semibold text-ink disabled:opacity-50"
              >
                {dict.cancel}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="accent-btn rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
              >
                {dict.save}
              </button>
            </div>
          </form>
        ) : null}

        {mode === "delete" ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={dict.back}
                onClick={backToDetails}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-bg text-ink"
              >
                <ArrowRight size={18} className={backIconClass} />
              </button>
              <p className="text-base font-bold text-danger">
                {fa ? "حذف خرید اقساطی" : "Delete installment purchase"}
              </p>
            </div>

            <div className="rounded-2xl border border-danger/30 bg-danger/10 p-4">
              <p className="text-sm font-medium leading-6 text-ink">
                {fa
                  ? `آیا از حذف «${plan.name}» و اقساط پرداخت‌نشده آن مطمئن هستید؟ اقساط پرداخت‌شده در هزینه‌ها باقی می‌مانند.`
                  : `Delete "${plan.name}" and its unpaid installments? Paid installments remain in expenses.`}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={backToDetails}
                className="rounded-xl bg-bg px-4 py-2 text-xs font-semibold text-ink disabled:opacity-50"
              >
                {dict.cancel}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={onDelete}
                className="rounded-xl bg-danger px-5 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                {dict.delete}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
