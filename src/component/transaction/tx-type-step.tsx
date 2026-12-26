"use client";

import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight } from "lucide-react";
import { SmartPasteButton } from "@/component/transaction/smart-paste-button";
import type { Dictionary } from "@/model/i18n";

export function TxTypeStep({
  dict,
  onExpense,
  onIncome,
  onTransfer,
  onSmartPaste,
}: {
  dict: Dictionary;
  onExpense: () => void;
  onIncome: () => void;
  onTransfer: () => void;
  onSmartPaste?: () => void;
}) {
  return (
    <div className="space-y-3">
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
      <button
        type="button"
        className="flex w-full items-center justify-center gap-3 rounded-2xl border border-line bg-bg px-3 py-4"
        onClick={onTransfer}
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-accent/30 text-ink">
          <ArrowLeftRight size={20} />
        </span>
        <span className="font-semibold">{dict.transferBetweenAccounts}</span>
      </button>
      {onSmartPaste ? <SmartPasteButton onClick={onSmartPaste} /> : null}
    </div>
  );
}
