"use client";

import { Pencil, RotateCcw } from "lucide-react";
import { TrashButton } from "@/component/action-icons";
import { BankIcon } from "@/component/bank-icon";
import { ProviderIcon } from "@/component/provider-icon";
import { useTxCategories } from "@/component/transaction/tx-category-provider";
import { TxIcon } from "@/component/tx-icon";
import { BANK_BALANCE_MASK } from "@/utils/bank-accounts";
import { formatToman } from "@/utils/format";
import { useLoanCatalog } from "@/utils/use-loan-catalog";
import { isLoanTx, isLockedTx, transactionSubtitle } from "@/utils/tx-meta";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { HomeTx } from "@/model/query";

export function TxRow({
  tx,
  locale,
  dict,
  iconSize = 44,
  compact = false,
  hidden = false,
  amountClassName = "font-semibold",
  editOpen = false,
  onEdit,
  onDelete,
}: {
  tx: HomeTx;
  locale: Locale;
  dict: Dictionary;
  iconSize?: number;
  compact?: boolean;
  hidden?: boolean;
  amountClassName?: string;
  editOpen?: boolean;
  onEdit?: (tx: HomeTx) => void;
  onDelete?: (tx: HomeTx) => void;
}) {
  const catalog = useLoanCatalog();
  const locked = isLockedTx(tx);
  const customCategory = useTxCategories().get(tx.category);
  const showActions = Boolean(onEdit && onDelete);

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        {isLoanTx(tx) && tx.provider ? (
          <BankIcon bank={tx.provider} size={iconSize} />
        ) : tx.provider ? (
          <ProviderIcon provider={tx.provider} size={iconSize} />
        ) : (
          <TxIcon category={tx.category} size={iconSize} colored />
        )}
        <div className="min-w-0">
          <p className={`truncate font-medium ${compact ? "text-sm" : ""}`}>
            {isLoanTx(tx) && tx.provider ? catalog.bankLabel(tx.provider, locale) : tx.name}
          </p>
          <p className={`muted truncate ${compact ? "text-[11px]" : "text-xs"}`}>
            {transactionSubtitle(tx, dict, locale, catalog.bankLabel, customCategory?.name)}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <p
          className={`${amountClassName} ${
            tx.type === "income" ? "text-income" : tx.type === "transfer" ? "text-ink" : "text-danger"
          }`}
        >
          {!hidden && tx.type === "income" ? "+" : ""}
          {hidden ? BANK_BALANCE_MASK : formatToman(tx.amount, locale)}
        </p>
        {showActions ? (
          <>
            <button
              type="button"
              className="card accent-toggle flex h-8 w-8 items-center justify-center transition-colors disabled:opacity-40"
              aria-label={dict.editTransaction}
              aria-expanded={editOpen}
              onClick={() => onEdit?.(tx)}
            >
              <Pencil size={14} />
            </button>
            {locked ? (
              <button
                type="button"
                className="card flex h-8 w-8 items-center justify-center text-warning"
                aria-label={locale === "fa" ? "بازگرداندن پرداخت" : "Revert payment"}
                onClick={() => onDelete?.(tx)}
              >
                <RotateCcw size={14} />
              </button>
            ) : (
              <TrashButton
                className="card flex h-8 w-8 items-center justify-center text-danger disabled:opacity-40"
                aria-label={dict.delete}
                onClick={() => onDelete?.(tx)}
                size={14}
              />
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
