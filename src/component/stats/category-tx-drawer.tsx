"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { Skeleton } from "@/component/skeleton";
import { useTxCategories } from "@/component/transaction/tx-category-provider";
import { transactionCategoryLabel } from "@/utils/transaction-category";
import { TxIcon } from "@/component/tx-icon";
import { TxRow } from "@/component/transaction/tx-row";
import { useTxManage } from "@/component/transaction/use-tx-manage";
import { BANK_BALANCE_MASK } from "@/utils/bank-accounts";
import { useLockAppScroll } from "@/utils/use-lock-app-scroll";
import { formatToman } from "@/utils/format";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { HomeTx } from "@/model/query";

export function CategoryTxDrawer({
  visible,
  category,
  total,
  transactions,
  loading,
  hidden = false,
  locale,
  dict,
  onClose,
}: {
  visible: boolean;
  category: string;
  total: number;
  transactions: HomeTx[];
  loading: boolean;
  hidden?: boolean;
  locale: Locale;
  dict: Dictionary;
  onClose: () => void;
}) {
  const manage = useTxManage(locale, dict);
  const label = transactionCategoryLabel(category, dict, useTxCategories().get(category));
  const dialogRef = useRef<HTMLDivElement>(null);
  useLockAppScroll(visible);

  useEffect(() => {
    if (!visible) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    return () => previouslyFocused?.focus();
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !manage.managing) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [manage.managing, onClose, visible]);

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button
        type="button"
        className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        aria-label={dict.cancel}
        tabIndex={-1}
        onClick={onClose}
      />
      <div
        className={`relative max-h-[82dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        onKeyDown={event => {
          if (event.key !== "Tab" || manage.managing) return;
          const elements = dialogRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)");
          if (!elements?.length) return;
          const first = elements[0], last = elements[elements.length - 1];
          if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
            event.preventDefault(); last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault(); first.focus();
          }
        }}
        aria-modal="true"
        aria-labelledby="category-tx-title"
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <div className="mb-4 flex items-center gap-3 border-b border-line pb-4">
          <TxIcon category={category} size={44} colored />
          <div className="min-w-0">
            <p id="category-tx-title" className="truncate text-base font-bold">
              {label}
            </p>
            <p className="muted text-xs">{dict.categoryTransactions}</p>
          </div>
          <p className="ms-auto shrink-0 text-xs font-semibold">{hidden ? BANK_BALANCE_MASK : formatToman(total, locale)}</p>
          <button type="button" className="card flex h-9 w-9 shrink-0 items-center justify-center" aria-label={locale === "fa" ? "بستن" : "Close"} onClick={onClose}><X size={16} /></button>
        </div>
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-11 w-11 rounded-lg" />
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-28" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <p className="muted text-xs">{dict.emptyTx}</p>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx) => (
              <TxRow
                key={tx.id}
                tx={tx}
                locale={locale}
                dict={dict}
                iconSize={44}
                compact
                hidden={hidden}
                amountClassName="text-xs font-semibold"
                editOpen={manage.editingId === tx.id}
                onEdit={hidden ? undefined : manage.startEdit}
                onDelete={hidden ? undefined : manage.startDelete}
              />
            ))}
          </div>
        )}
      </div>
      {manage.drawers}
    </div>
  );
}
