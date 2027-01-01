import { Check, Coffee, GraduationCap, Landmark, ShoppingBasket, Tag, Wallet } from "lucide-react";
import { BankIcon } from "@/component/bank-icon";
import { Field } from "@/component/field";
import { formatPlainNumber, formatToman } from "@/utils/format";
import { monthLabel } from "@/utils/jalali";
import type { BankAccountRecord } from "@/model/bank-account";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import { formatAccountBalance, type SmartPasteDraft } from "./smart-paste-draft";

function CategoryBadgeIcon({
  categoryId,
  txType,
}: {
  categoryId: string;
  txType: "expense" | "income";
}) {
  if (categoryId === "daily") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">
        <ShoppingBasket size={15} />
      </span>
    );
  }
  if (categoryId === "bills") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-400">
        <Landmark size={15} />
      </span>
    );
  }
  if (categoryId === "cafe") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
        <Coffee size={15} />
      </span>
    );
  }
  if (categoryId === "installment") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400">
        <Wallet size={15} />
      </span>
    );
  }
  if (categoryId === "university") {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
        <GraduationCap size={15} />
      </span>
    );
  }
  return (
    <span
      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
        txType === "income" ? "bg-income/15 text-income" : "bg-sky-500/15 text-sky-400"
      }`}
    >
      <Tag size={15} />
    </span>
  );
}

export function SmartPasteItemCard({
  item, selectedCategoryId, selectedCategoryLabel, selectedAccount, accountsAvailable,
  bankLabel, locale, dict, onUpdate, onPickCategory, onPickAccount,
}: {
  item: SmartPasteDraft;
  selectedCategoryId: string;
  selectedCategoryLabel: string;
  selectedAccount: BankAccountRecord | null;
  accountsAvailable: boolean;
  bankLabel: (id: string, locale: Locale) => string;
  locale: Locale;
  dict: Dictionary;
  onUpdate: (patch: Partial<SmartPasteDraft>) => void;
  onPickCategory: () => void;
  onPickAccount: () => void;
}) {
  const isComplete = Boolean(item.title.trim() && selectedCategoryId);
  const bankName = item.bank ? bankLabel(item.bank, locale) : null;
  return (
    <div
      className={`rounded-2xl border p-3.5 transition ${
        item.selected
          ? isComplete
            ? "border-accent/60 bg-bg"
            : "border-line bg-bg"
          : "border-line bg-bg/50 opacity-60"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <button
          type="button"
          onClick={() => onUpdate({ selected: !item.selected })}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
            item.selected
              ? "border-accent bg-accent text-accent-ink"
              : "border-line bg-card"
          }`}
        >
          {item.selected ? <Check size={13} strokeWidth={3} /> : null}
        </button>

        <div className="min-w-0 flex-1 space-y-3">
          {/* Header: Type + Bank + Date + Amount */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              {item.bank ? <BankIcon bank={item.bank} size={32} /> : null}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-block rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                      item.type === "income"
                        ? "bg-income/15 text-income"
                        : "bg-danger/15 text-danger"
                    }`}
                  >
                    {item.type === "income" ? dict.income : dict.expense}
                  </span>
                  {bankName ? (
                    <span className="truncate text-xs font-semibold text-ink">
                      {bankName}
                    </span>
                  ) : null}
                </div>
                <p className="muted mt-0.5 text-[11px]">
                  {formatPlainNumber(item.jalaliDay, locale)}{" "}
                  {monthLabel(item.jalaliMonth, locale)}{" "}
                  {formatPlainNumber(item.jalaliYear, locale)}
                  {item.time ? ` • ${item.time}` : ""}
                </p>
              </div>
            </div>
            <span
              className={`shrink-0 text-sm font-bold ${
                item.type === "income" ? "text-income" : "text-ink"
              }`}
            >
              {item.type === "income" ? "+" : "-"}
              {formatToman(item.amount, locale)}
            </span>
          </div>

          {/* Name & Category side-by-side in one row */}
          <div className="grid grid-cols-2 items-end gap-2.5">
            <Field
              label={dict.txName}
              value={item.title}
              onChange={(value) => onUpdate({ title: value })}
            />

            <div className="space-y-1">
              <span className="muted flex items-center gap-1.5 text-xs font-medium">
                <Tag size={14} className="opacity-75" />
                {dict.category}
              </span>
              <button
                type="button"
                onClick={onPickCategory}
                className="flex h-[46px] w-full items-center gap-2 rounded-xl border border-line bg-card px-2.5 text-start transition focus:border-accent"
              >
                <CategoryBadgeIcon
                  categoryId={selectedCategoryId}
                  txType={item.type}
                />
                <span className="truncate text-xs font-bold text-ink">
                  {selectedCategoryLabel}
                </span>
              </button>
            </div>
          </div>

          {/* Bank Account - full-width single row opening dedicated slide */}
          {accountsAvailable ? (
            <div className="space-y-1">
              <span className="muted flex items-center gap-1.5 text-xs font-medium">
                <Landmark size={14} className="opacity-75" />
                حساب‌های بانکی
              </span>
              <button
                type="button"
                onClick={onPickAccount}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-line bg-card px-3 py-2.5 text-start transition focus:border-accent"
              >
                {selectedAccount ? (
                  <>
                    <div className="flex min-w-0 items-center gap-2.5">
                      <BankIcon bank={selectedAccount.bankSlug} size={30} />
                      <span className="truncate text-sm font-bold text-ink">
                        {selectedAccount.name}
                      </span>
                    </div>
                    <span className="shrink-0 rounded-full bg-bg px-2.5 py-1 text-[11px] font-semibold text-ink">
                      {bankLabel(selectedAccount.bankSlug, locale)}{" "}
                      {formatAccountBalance(selectedAccount.balance, locale)}
                    </span>
                  </>
                ) : (
                  <span className="muted text-sm">بدون حساب</span>
                )}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
