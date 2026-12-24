"use client";

import { Plus } from "lucide-react";
import { useTxCategories } from "@/component/transaction/tx-category-provider";
import { transactionCategoryLabel } from "@/utils/transaction-category";
import { TxIcon } from "@/component/tx-icon";
import type { Dictionary } from "@/model/i18n";

export function TxCategoryStep({
  categories,
  category,
  dict,
  onPick,
  onNew,
}: {
  categories: readonly string[];
  category: string;
  dict: Dictionary;
  onPick: (category: string) => void;
  onNew?: () => void;
}) {
  const custom = useTxCategories();
  return (
    <div className="space-y-2">
      {onNew ? (
        <button type="button" onClick={onNew}
          className="flex w-full items-center gap-3 rounded-2xl border border-dashed border-line bg-bg p-3 text-start font-semibold">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-card">
            <Plus aria-hidden="true" size={20} />
          </span>
          {dict.newCategory}
        </button>
      ) : null}
      {categories.map((item) => {
        const selected = item === category;
        return (
          <button
            key={item}
            type="button"
            className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-start ${
              selected ? "border-transparent accent-btn" : "border-line bg-bg"
            }`}
            aria-pressed={selected}
            onClick={() => onPick(item)}
          >
            <TxIcon
              category={item}
              size={40}
              colored={!selected}
              className={selected ? "bg-transparent" : "bg-card"}
            />
            <span className="min-w-0 wrap-break-word font-semibold">
              {transactionCategoryLabel(item, dict, custom.get(item))}
            </span>
          </button>
        );
      })}
    </div>
  );
}
