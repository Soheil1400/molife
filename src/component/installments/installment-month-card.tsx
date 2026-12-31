"use client";

import { ChevronDown } from "lucide-react";
import { PaymentStatusRow } from "@/component/payment-status-row";
import { ProviderIcon } from "@/component/provider-icon";
import { daysPastDue, daysUntilDue } from "@/utils/due-date";
import { formatPlainNumber, formatToman } from "@/utils/format";
import { monthLabel } from "@/utils/jalali";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { InstallmentMonthGroup } from "@/model/installment";

export function InstallmentMonthCard({
  group,
  locale,
  dict,
  compact = false,
  today,
  payingId,
  openKeys,
  onToggle,
  onPay,
}: {
  group: InstallmentMonthGroup;
  locale: Locale;
  dict: Dictionary;
  compact?: boolean;
  today?: { year: number; month: number; day: number } | null;
  payingId?: string | null;
  openKeys: string[];
  onToggle: (key: string) => void;
  onPay?: (id: string) => void;
}) {
  return (
    <section className={`card p-5 ${compact ? "text-sm" : ""}`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-semibold">
          {monthLabel(group.month, locale)} {formatPlainNumber(group.year, locale)}
        </h2>
        <p className={`${compact ? "text-xs" : "text-sm"} font-semibold text-ink`}>{formatToman(group.total, locale)}</p>
      </div>
      <div className="space-y-2">
        {group.providers.map((providerGroup) => {
          const openKey = `${group.key}-${providerGroup.provider}`;
          const open = openKeys.includes(openKey);
          return (
            <div key={openKey} className="rounded-2xl bg-bg">
              <button
                type="button"
                className="flex w-full items-center justify-between gap-3 px-3 py-3 text-start"
                onClick={() => onToggle(openKey)}
                aria-expanded={open}
              >
                <span className="flex items-center gap-3">
                  <ProviderIcon provider={providerGroup.provider} size={40} />
                  <span className="font-semibold">
                    {dict[providerGroup.provider as keyof typeof dict] ??
                      providerGroup.provider}
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  <span className={`${compact ? "text-xs" : "text-sm"} font-semibold text-ink`}>
                    {formatToman(providerGroup.total, locale)}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`muted transition-transform ${open ? "rotate-180" : ""}`}
                  />
                </span>
              </button>
              {open ? (
                <div className="border-t border-line px-3 py-3">
                  {providerGroup.items.map((tx, index) => {
                    const paid = Boolean(tx.installmentPaidAt);
                    const overdueDays = !paid && today ? daysPastDue(tx, today) : 0;
                    const remainingDays = !paid && today ? daysUntilDue(tx, today) : 0;
                    const dueDateLabel = `${formatPlainNumber(tx.jalaliDay, locale)} ${monthLabel(tx.jalaliMonth, locale)}`;
                    const isSingle = tx.installmentCount === 1 || tx.planType === "single";
                    return (
                      <div key={tx.id}>
                        {index > 0 ? (
                          <div className="mx-4 my-3 h-px bg-line" aria-hidden="true" />
                        ) : null}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-3">
                            <p className="font-medium">{tx.name}</p>
                            <div className="flex items-center gap-2">
                              <span className={`rounded-full bg-card px-2 py-1 font-semibold ${compact ? "text-[11px]" : "text-xs"}`}>
                                {isSingle
                                  ? dict.planSingle
                                  : `${dict.installmentOf} ${formatPlainNumber(tx.installmentIndex ?? 1, locale)}`}
                              </span>
                              <p className={`${compact ? "text-xs" : "text-sm"} font-semibold text-ink`}>
                                {formatToman(tx.amount, locale)}
                              </p>
                            </div>
                          </div>
                          <PaymentStatusRow
                            paid={paid}
                            overdueDays={overdueDays}
                            remainingDays={remainingDays}
                            dueDateLabel={dueDateLabel}
                            paying={Boolean(payingId)}
                            locale={locale}
                            dict={dict}
                            onPay={onPay ? () => onPay(tx.id) : undefined}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
