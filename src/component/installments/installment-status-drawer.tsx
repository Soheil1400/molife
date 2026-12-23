"use client";

import { ProviderIcon } from "@/component/provider-icon";
import { formatPlainNumber, formatToman } from "@/utils/format";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { InstallmentStatusSummary } from "@/model/installment";

export function InstallmentStatusDrawer({
  visible,
  locale,
  dict,
  summary,
  onClose,
}: {
  visible: boolean;
  locale: Locale;
  dict: Dictionary;
  summary: InstallmentStatusSummary;
  onClose: () => void;
}) {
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
        <p className="text-lg font-bold">{dict.installmentStatus}</p>
        <div className="mt-4 rounded-2xl bg-bg px-4 py-3">
          <p className="muted text-xs">{dict.installmentTotal}</p>
          <p className="mt-1 text-xl font-bold">{formatToman(summary.total, locale)}</p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] leading-4">
            <p className="rounded-lg bg-card px-3 py-2">
              <span className="muted">{dict.loanPaid}: </span>
              {formatToman(summary.paid, locale)}
            </p>
            <p className="rounded-lg bg-card px-3 py-2 text-end">
              <span className="muted">{dict.loanRemaining}: </span>
              {formatToman(summary.remaining, locale)}
            </p>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          {summary.items.map((item) => (
            <div key={item.id} className="rounded-2xl bg-bg px-3 py-3">
              <div className="flex items-center gap-3">
                <ProviderIcon provider={item.provider} size={36} />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{item.name}</span>
                  <span className="muted text-xs">
                    {dict[item.provider as keyof typeof dict] ?? item.provider}
                  </span>
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] leading-4">
                <p>
                  <span className="muted">{dict.loanPaid}: </span>
                  {formatToman(item.paid, locale)}
                </p>
                <p className="text-end">
                  <span className="muted">{dict.loanRemaining}: </span>
                  {formatToman(item.remaining, locale)}
                </p>
              </div>
              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="muted">{dict.loanProgress}</span>
                  <span className="font-semibold">{formatPlainNumber(item.progress, locale)}٪</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-card">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
