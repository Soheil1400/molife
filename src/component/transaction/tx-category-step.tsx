"use client";

import { TxIcon } from "@/component/tx-icon";
import type { Dictionary } from "@/model/i18n";

export function TxCategoryStep({
  categories,
  category,
  dict,
  onPick,
}: {
  categories: readonly string[];
  category: string;
  dict: Dictionary;
  onPick: (category: string) => void;
}) {
  return (
    <div className="space-y-2">
      {categories.map((item) => {
        const selected = item === category;
        return (
          <button
            key={item}
            type="button"
            className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-start ${
              selected ? "border-transparent accent-btn" : "border-line bg-bg"
            }`}
            onClick={() => onPick(item)}
          >
            <TxIcon
              category={item}
              size={40}
              colored={!selected}
              className={selected ? "bg-transparent" : "bg-card"}
            />
            <span className="font-semibold">
              {dict[item as keyof typeof dict] as string}
            </span>
          </button>
        );
      })}
    </div>
  );
}
