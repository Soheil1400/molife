"use client";

import { formatToman } from "@/utils/format";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";

type DebtSummary = {
  payable: { total: number; outstanding: number };
  receivable: { total: number; outstanding: number };
};

export function DebtStatusDrawer({
  visible,
  locale,
  dict,
  summary,
  onClose,
}: {
  visible: boolean;
  locale: Locale;
  dict: Dictionary;
  summary: DebtSummary;
  onClose: () => void;
}) {
  const total = summary.payable.total + summary.receivable.total;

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
        className={`relative max-h-[88dvh] w-full max-w-[430px] overflow-y-auto rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <p className="text-base font-bold">{dict.debtStatus}</p>
        <div className="mt-4 rounded-2xl bg-bg px-4 py-3">
          <p className="muted text-[11px] leading-4">{dict.debtTotal}</p>
          <p className="mt-1 text-lg font-bold">{formatToman(total, locale)}</p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {(["payable", "receivable"] as const).map((kind) => (
            <div key={kind} className="rounded-2xl bg-bg px-3 py-3">
              <p className={`text-xs font-bold ${kind === "payable" ? "text-danger" : "text-income"}`}>
                {kind === "payable" ? dict.debtPayable : dict.debtReceivable}
              </p>
              <dl className="mt-2 space-y-1 text-xs">
                <div className="flex flex-wrap justify-between gap-x-1">
                  <dt className="muted">{dict.debtAll}</dt>
                  <dd className="font-semibold">{formatToman(summary[kind].total, locale)}</dd>
                </div>
                <div className="flex flex-wrap justify-between gap-x-1">
                  <dt className="muted">{dict.debtBalance}</dt>
                  <dd className="font-semibold">{formatToman(summary[kind].outstanding, locale)}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
