"use client";

import { FormEvent } from "react";
import { Banknote, Hash, Tags, Type } from "lucide-react";
import { JalaliDateField } from "@/component/jalali-date-field";
import { useTxCategories } from "@/component/transaction/tx-category-provider";
import { transactionCategoryLabel } from "@/utils/transaction-category";
import { TxIcon } from "@/component/tx-icon";
import { formatInputAmount, formatInputDecimal, formatPlainNumber, formatToman } from "@/utils/format";
import { monthLabel } from "@/utils/jalali";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { InstallmentDue, JalaliDate } from "@/model/installment";
import type { InstallmentProvider, InstallmentPlanType } from "@/model/constants";

export function TxDetailsStep({
  dict,
  locale,
  name,
  amount,
  quantity,
  category,
  isInstallment,
  today,
  year,
  month,
  day,
  calendarOpen,
  schedule,
  saving,
  step,
  provider,
  planType,
  onName,
  onAmount,
  onQuantity,
  onOpenCategory,
  onCalendarOpen,
  onDate,
  onSubmit,
}: {
  dict: Dictionary;
  locale: Locale;
  name: string;
  amount: string;
  quantity: string;
  category: string;
  isInstallment: boolean;
  today: JalaliDate | null;
  year: number | null;
  month: number | null;
  day: number | null;
  calendarOpen: boolean;
  schedule: InstallmentDue[];
  saving: boolean;
  step: number;
  provider: InstallmentProvider | null;
  planType: InstallmentPlanType | null;
  onName: (value: string) => void;
  onAmount: (value: string) => void;
  onQuantity: (value: string) => void;
  onOpenCategory: () => void;
  onCalendarOpen: (open: boolean) => void;
  onDate: (next: JalaliDate) => void;
  onSubmit: (event: FormEvent) => void;
}) {
  const custom = useTxCategories().get(category);
  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-sm muted">
            <Type size={16} /> {dict.txName}
          </span>
          <input
            className="w-full rounded-2xl border border-line bg-bg px-4 py-3 outline-none"
            value={name}
            onChange={(event) => onName(event.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-sm muted">
            <Banknote size={16} /> {dict.amount}
          </span>
          <input
            className="w-full rounded-2xl border border-line bg-bg px-4 py-3 font-semibold outline-none"
            inputMode="numeric"
            value={amount}
            onChange={(event) => onAmount(formatInputAmount(event.target.value, locale))}
            placeholder={locale === "fa" ? "۰" : "0"}
          />
        </label>
      </div>
      <div>
        <p className="mb-2 flex items-center gap-2 text-sm muted">
          <Tags size={16} />
          {dict.category}
        </p>
        <button
          type="button"
          className="flex w-full items-center justify-between rounded-2xl border border-line bg-bg px-4 py-3"
          onClick={onOpenCategory}
        >
          <span className="flex min-w-0 items-center gap-2">
            <TxIcon category={category} size={22} colored className="bg-transparent" />
            <span className="min-w-0 wrap-break-word text-start font-semibold">
              {transactionCategoryLabel(category, dict, custom)}
            </span>
          </span>
        </button>
      </div>
      {isInstallment ? (
        today && year && month && day ? (
          <JalaliDateField
            key={`${step}-${provider}-${planType}`}
            year={year}
            month={month}
            day={day}
            today={today}
            onOpenChange={onCalendarOpen}
            onChange={onDate}
          />
        ) : null
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-2 flex items-center gap-2 text-sm muted">
              <Hash size={16} /> {dict.quantity}
            </span>
            <input
              className="w-full rounded-2xl border border-line bg-bg px-4 py-3 outline-none"
              inputMode="decimal"
              value={quantity}
              onChange={(event) => onQuantity(formatInputDecimal(event.target.value, locale))}
            />
          </label>
          {today && year && month && day ? (
            <JalaliDateField
              key={step}
              year={year}
              month={month}
              day={day}
              today={today}
              compact
              className={calendarOpen ? "col-span-2" : ""}
              onOpenChange={onCalendarOpen}
              onChange={onDate}
            />
          ) : null}
        </div>
      )}
      {schedule.length > 0 ? (
        <div className="rounded-2xl border border-line bg-bg p-3">
          <p className="mb-2 text-sm muted">{dict.installmentSchedule}</p>
          <div className="space-y-2">
            {schedule.map((item) => (
              <div
                key={`${item.year}-${item.month}-${item.day}-${item.index}`}
                className="flex items-center justify-between text-sm"
              >
                <span>
                  {dict.installmentOf} {formatPlainNumber(item.index, locale)} ·{" "}
                  {formatPlainNumber(item.day, locale)} {monthLabel(item.month, locale)}{" "}
                  {formatPlainNumber(item.year, locale)}
                </span>
                <span className="font-semibold">{formatToman(item.amount, locale)}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
      <button className="accent-btn w-full rounded-lg py-3 font-semibold" disabled={saving}>
        {saving ? dict.loading : dict.save}
      </button>
    </form>
  );
}
