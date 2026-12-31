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
  onPayMany,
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
  onPayMany?: (ids: string[]) => void;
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
                  {(() => {
                    const isSinglePlan = (tx: (typeof providerGroup.items)[number]) =>
                      tx.installmentCount === 1 || tx.planType === "single";
                    const canAggregateSingles =
                      providerGroup.provider === "snapp" || providerGroup.provider === "digipay";
                    const singleItems = canAggregateSingles
                      ? providerGroup.items.filter(isSinglePlan)
                      : [];
                    const aggregateSingles = singleItems.length > 1;
                    const regularItems = aggregateSingles
                      ? providerGroup.items.filter((tx) => !isSinglePlan(tx))
                      : providerGroup.items;

                    const rows: Array<{
                      key: string;
                      title: string;
                      badge: string;
                      amount: number;
                      paid: boolean;
                      overdueDays: number;
                      remainingDays: number;
                      dueDateLabel: string;
                      ids: string[];
                    }> = regularItems.map((tx) => {
                      const paid = Boolean(tx.installmentPaidAt);
                      const overdueDays = !paid && today ? daysPastDue(tx, today) : 0;
                      const remainingDays = !paid && today ? daysUntilDue(tx, today) : 0;
                      const isSingle = isSinglePlan(tx);
                      return {
                        key: tx.id,
                        title: tx.name,
                        badge: isSingle
                          ? dict.planSingle
                          : `${dict.installmentOf} ${formatPlainNumber(tx.installmentIndex ?? 1, locale)}`,
                        amount: tx.amount,
                        paid,
                        overdueDays,
                        remainingDays,
                        dueDateLabel: `${formatPlainNumber(tx.jalaliDay, locale)} ${monthLabel(tx.jalaliMonth, locale)}`,
                        ids: [tx.id],
                      };
                    });

                    if (aggregateSingles) {
                      const first = singleItems[0];
                      const unpaidIds = singleItems
                        .filter((tx) => !tx.installmentPaidAt)
                        .map((tx) => tx.id);
                      const paid = unpaidIds.length === 0;
                      const overdueDays = !paid && today ? daysPastDue(first, today) : 0;
                      const remainingDays = !paid && today ? daysUntilDue(first, today) : 0;
                      const totalAmount = singleItems.reduce((sum, tx) => sum + tx.amount, 0);
                      rows.push({
                        key: `${openKey}-single-total`,
                        title: dict.planSingle,
                        badge:
                          locale === "fa"
                            ? `${formatPlainNumber(singleItems.length, locale)} خرید`
                            : `${formatPlainNumber(singleItems.length, locale)} items`,
                        amount: totalAmount,
                        paid,
                        overdueDays,
                        remainingDays,
                        dueDateLabel: `${formatPlainNumber(first.jalaliDay, locale)} ${monthLabel(first.jalaliMonth, locale)}`,
                        ids: unpaidIds,
                      });
                    }

                    return rows.map((row, index) => (
                      <div key={row.key}>
                        {index > 0 ? (
                          <div className="mx-4 my-3 h-px bg-line" aria-hidden="true" />
                        ) : null}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-3">
                            <p className="font-medium">{row.title}</p>
                            <div className="flex items-center gap-2">
                              <span className={`rounded-full bg-card px-2 py-1 font-semibold ${compact ? "text-[11px]" : "text-xs"}`}>
                                {row.badge}
                              </span>
                              <p className={`${compact ? "text-xs" : "text-sm"} font-semibold text-ink`}>
                                {formatToman(row.amount, locale)}
                              </p>
                            </div>
                          </div>
                          <PaymentStatusRow
                            paid={row.paid}
                            overdueDays={row.overdueDays}
                            remainingDays={row.remainingDays}
                            dueDateLabel={row.dueDateLabel}
                            paying={Boolean(payingId)}
                            locale={locale}
                            dict={dict}
                            onPay={
                              row.ids.length > 1 && onPayMany
                                ? () => onPayMany(row.ids)
                                : onPay && row.ids.length === 1
                                  ? () => onPay(row.ids[0])
                                  : undefined
                            }
                          />
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
