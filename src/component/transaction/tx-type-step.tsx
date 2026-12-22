"use client";

import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import type { Dictionary } from "@/model/i18n";

export function TxTypeStep({
  dict,
  onExpense,
  onIncome,
}: {
  dict: Dictionary;
  onExpense: () => void;
  onIncome: () => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        type="button"
        className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-bg px-3 py-5"
        onClick={onExpense}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-danger/15 text-danger">
          <ArrowUpRight size={24} />
        </span>
        <span className="font-semibold text-danger">{dict.expense}</span>
      </button>
      <button
        type="button"
        className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-bg px-3 py-5"
        onClick={onIncome}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-income/15 text-income">
          <ArrowDownLeft size={24} />
        </span>
        <span className="font-semibold text-income">{dict.income}</span>
      </button>
    </div>
  );
}
