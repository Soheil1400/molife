"use client";

import { Banknote, CreditCard } from "lucide-react";
import type { Dictionary } from "@/model/i18n";

export function TxPayMethodStep({
  dict,
  onCash,
  onInstallment,
}: {
  dict: Dictionary;
  onCash: () => void;
  onInstallment: () => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        type="button"
        className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-bg px-3 py-5"
        onClick={onCash}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/30 text-ink">
          <Banknote size={24} />
        </span>
        <span className="font-semibold">{dict.cashPay}</span>
      </button>
      <button
        type="button"
        className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-bg px-3 py-5"
        onClick={onInstallment}
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-warning/15 text-warning">
          <CreditCard size={24} />
        </span>
        <span className="font-semibold">{dict.installmentPay}</span>
      </button>
    </div>
  );
}
