"use client";

import { useEffect } from "react";
import { ProviderIcon } from "@/component/provider-icon";
import { Skeleton } from "@/component/skeleton";
import { TxIcon } from "@/component/tx-icon";
import { formatPlainNumber, formatToman } from "@/utils/format";
import { monthLabel } from "@/utils/jalali";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { HomeTx } from "@/model/query";

export function CategoryTxDrawer({
  visible,
  category,
  total,
  transactions,
  loading,
  locale,
  dict,
  onClose,
}: {
  visible: boolean;
  category: string;
  total: number;
  transactions: HomeTx[];
  loading: boolean;
  locale: Locale;
  dict: Dictionary;
  onClose: () => void;
}) {
  const label = dict[category as keyof typeof dict] ?? category;

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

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
        className={`relative max-h-[82dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-tx-title"
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <div className="mb-4 flex items-center gap-3">
          <TxIcon category={category} size={44} colored />
          <div className="min-w-0">
            <p id="category-tx-title" className="truncate text-lg font-bold">
              {label}
            </p>
            <p className="muted text-sm">{dict.categoryTransactions}</p>
          </div>
          <p className="ms-auto shrink-0 font-semibold">{formatToman(total, locale)}</p>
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
          <p className="muted text-sm">{dict.emptyTx}</p>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {tx.provider ? (
                    <ProviderIcon provider={tx.provider} size={44} />
                  ) : (
                    <TxIcon category={tx.category} colored />
                  )}
                  <div>
                    <p className="font-medium">{tx.name}</p>
                    <p className="muted text-xs">
                      {tx.provider
                        ? `${dict[tx.provider as keyof typeof dict] ?? tx.provider} · ${dict.installmentOf} ${formatPlainNumber(tx.installmentIndex ?? 1, locale)}/${formatPlainNumber(tx.installmentCount ?? 1, locale)}`
                        : (dict[tx.category as keyof typeof dict] ?? tx.category)}{" "}
                      · {formatPlainNumber(tx.jalaliDay, locale)}{" "}
                      {monthLabel(tx.jalaliMonth, locale)}
                    </p>
                  </div>
                </div>
                <p
                  className={`font-semibold ${
                    tx.type === "income" ? "text-income" : "text-danger"
                  }`}
                >
                  {tx.type === "income" ? "+" : "-"}
                  {formatToman(tx.amount, locale)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
