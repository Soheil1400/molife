"use client";

import { FormEvent } from "react";
import { Banknote, Tags, Type } from "lucide-react";
import { JalaliDateField } from "@/component/jalali-date-field";
import { AccountSelectField } from "@/component/transaction/account-select-field";
import { useTxCategories } from "@/component/transaction/tx-category-provider";
import { transactionCategoryLabel } from "@/utils/transaction-category";
import { TxIcon } from "@/component/tx-icon";
import { BANK_BALANCE_MASK, formatBankBalance } from "@/utils/bank-accounts";
import { formatInputAmount, formatPlainNumber, formatToman, parseAmount } from "@/utils/format";
import { monthLabel } from "@/utils/jalali";
import { exceedsBalance, previewBalanceAfter, restoredAccountBalance, type LedgerTx } from "@/utils/tx-ledger";
import type { BankAccountRecord } from "@/model/bank-account";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { InstallmentDue, JalaliDate } from "@/model/installment";
import type { InstallmentProvider, InstallmentPlanType } from "@/model/constants";

export function TxDetailsStep({
  dict,
  locale,
  name,
  amount,
  category,
  isInstallment,
  today,
  year,
  month,
  day,
  schedule,
  saving,
  step,
  provider,
  planType,
  onName,
  onAmount,
  onOpenCategory,
  onOpenDate,
  onDate,
  onSubmit,
  txType = "expense",
  accounts = [],
  accountId = null,
  toAccountId = null,
  hideBalances = false,
  originalTx = null,
  locked = false,
  onAccountId,
  onToAccountId,
  onAddAccount,
}: {
  dict: Dictionary;
  locale: Locale;
  name: string;
  amount: string;
  category: string;
  isInstallment: boolean;
  today: JalaliDate | null;
  year: number | null;
  month: number | null;
  day: number | null;
  schedule: InstallmentDue[];
  saving: boolean;
  step: number;
  provider: InstallmentProvider | null;
  planType: InstallmentPlanType | null;
  onName: (value: string) => void;
  onAmount: (value: string) => void;
  onOpenCategory: () => void;
  onOpenDate: () => void;
  onDate: (next: JalaliDate) => void;
  onSubmit: (event: FormEvent) => void;
  txType?: "expense" | "income" | "transfer";
  accounts?: BankAccountRecord[];
  accountId?: string | null;
  toAccountId?: string | null;
  hideBalances?: boolean;
  originalTx?: LedgerTx | null;
  locked?: boolean;
  onAccountId?: (value: string | null) => void;
  onToAccountId?: (value: string | null) => void;
  onAddAccount?: () => void;
}) {
  const custom = useTxCategories().get(category);
  const isTransfer = txType === "transfer";
  const parsedAmount = parseAmount(amount);
  const effectiveAmount =
    isInstallment && schedule.length > 0 ? schedule[0].amount : parsedAmount;
  const selected = accounts.find((account) => account.id === accountId) ?? null;
  const destination = accounts.find((account) => account.id === toAccountId) ?? null;
  const selectedBalance = selected ? restoredAccountBalance(selected.balance, selected.id, originalTx) : "0";
  const destinationBalance = destination ? restoredAccountBalance(destination.balance, destination.id, originalTx) : "0";
  const showAccounts = Boolean(onAccountId && onAddAccount);
  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-sm muted">
            <Type size={16} /> {dict.txName}
          </span>
          <input
            className="w-full rounded-2xl border border-line bg-bg px-4 py-3 outline-none disabled:opacity-60"
            value={name}
            disabled={locked}
            onChange={(event) => onName(event.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-sm muted">
            <Banknote size={16} /> {dict.amount}
          </span>
          <input
            className="w-full rounded-2xl border border-line bg-bg px-4 py-3 font-semibold outline-none disabled:opacity-60"
            inputMode="numeric"
            value={amount}
            disabled={locked}
            onChange={(event) => onAmount(formatInputAmount(event.target.value, locale))}
            placeholder={locale === "fa" ? "۰" : "0"}
          />
        </label>
      </div>
      {isTransfer ? (
        <>
          {today && year && month && day ? (
            <JalaliDateField
              key={isInstallment ? `${step}-${provider}-${planType}` : step}
              year={year}
              month={month}
              day={day}
              today={today}
              onOpen={onOpenDate}
              onChange={onDate}
            />
          ) : null}
          {showAccounts ? (
            <div className="grid grid-cols-2 gap-3">
              <AccountSelectField
                accounts={accounts}
                value={accountId}
                locale={locale}
                dict={dict}
                hideBalances={hideBalances}
                allowNone={false}
                disabled={locked}
                excludeId={toAccountId}
                label={dict.fromAccount}
                onChange={onAccountId!}
                onAdd={onAddAccount!}
              />
              <AccountSelectField
                accounts={accounts}
                value={toAccountId}
                locale={locale}
                dict={dict}
                hideBalances={hideBalances}
                allowNone={false}
                disabled={locked}
                excludeId={accountId}
                label={dict.toAccount}
                onChange={onToAccountId ?? (() => undefined)}
                onAdd={onAddAccount!}
              />
            </div>
          ) : null}
        </>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="mb-2 flex items-center gap-2 text-sm muted">
                <Tags size={16} />
                {dict.category}
              </p>
              <button
                type="button"
                disabled={locked}
                className="flex w-full items-center justify-between rounded-2xl border border-line bg-bg px-3 py-3 disabled:opacity-60"
                onClick={onOpenCategory}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <TxIcon category={category} size={22} colored className="bg-transparent" />
                  <span className="min-w-0 wrap-break-word text-start text-sm font-semibold">
                    {transactionCategoryLabel(category, dict, custom)}
                  </span>
                </span>
              </button>
            </div>
            {today && year && month && day ? (
              <JalaliDateField
                key={isInstallment ? `${step}-${provider}-${planType}` : step}
                year={year}
                month={month}
                day={day}
                today={today}
                compact
                onOpen={onOpenDate}
                onChange={onDate}
              />
            ) : null}
          </div>
          {showAccounts ? (
            <AccountSelectField
              accounts={accounts}
              value={accountId}
              locale={locale}
              dict={dict}
              hideBalances={hideBalances}
              disabled={locked}
              label={dict.bankAccounts}
              onChange={onAccountId!}
              onAdd={onAddAccount!}
            />
          ) : null}
        </>
      )}
      {showAccounts ? (
        <div className="space-y-1">
          {selected && effectiveAmount > 0 ? (
            <p className="muted text-xs leading-5">
              {dict.balanceAfterTx}:{" "}
              {hideBalances
                ? BANK_BALANCE_MASK
                : `${formatBankBalance(previewBalanceAfter(selectedBalance, txType, effectiveAmount), locale)} ${dict.tomanUnit}`}
            </p>
          ) : null}
          {isTransfer && destination && parsedAmount > 0 ? (
            <p className="muted text-xs leading-5">
              {dict.toAccount}:{" "}
              {hideBalances
                ? BANK_BALANCE_MASK
                : `${formatBankBalance(previewBalanceAfter(destinationBalance, "transfer", parsedAmount, "destination"), locale)} ${dict.tomanUnit}`}
            </p>
          ) : null}
          {selected && effectiveAmount > 0 && (txType === "expense" || txType === "transfer") && exceedsBalance(selectedBalance, effectiveAmount) ? (
            <p className="text-xs text-warning">{dict.insufficientBalance}</p>
          ) : null}
        </div>
      ) : null}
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
