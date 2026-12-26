"use client";

import { FormEvent, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BackButton } from "@/component/back-button";
import { BankAccountDialog, BankAccountForm } from "@/component/bank-accounts/bank-account-dialog";
import { useApp } from "@/component/providers";
import { NewTxCategoryStep } from "@/component/transaction/new-tx-category-step";
import { useTxCategories } from "@/component/transaction/tx-category-provider";
import { TxCategoryStep } from "@/component/transaction/tx-category-step";
import { TxDetailsStep } from "@/component/transaction/tx-details-step";
import { api } from "@/utils/client";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/utils/constants";
import { formatInputAmount, parseAmount } from "@/utils/format";
import { persistLastAccountId } from "@/utils/last-account";
import { bankAccountsQuery, invalidateTransactionQueries, queryKeys } from "@/utils/queries";
import type { BankAccountInput } from "@/model/bank-account";
import { useJalaliToday } from "@/utils/use-jalali-today";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { HomeTx } from "@/model/query";

export function TxEditDrawer({
  visible,
  tx,
  locale,
  dict,
  onClose,
  onSaved,
  onError,
}: {
  visible: boolean;
  tx: HomeTx;
  locale: Locale;
  dict: Dictionary;
  onClose: () => void;
  onSaved: () => void;
  onError: (message: string) => void;
}) {
  const today = useJalaliToday();
  const queryClient = useQueryClient();
  const { hideBalances } = useApp();
  const accountsQuery = useQuery(bankAccountsQuery());
  const accounts = accountsQuery.data?.accounts ?? [];
  const [step, setStep] = useState<"details" | "category" | "newCategory">("details");
  const type = tx.type;
  const [accountId, setAccountId] = useState<string | null>(tx.accountId ?? null);
  const [toAccountId, setToAccountId] = useState<string | null>(tx.toAccountId ?? null);
  const [addingAccount, setAddingAccount] = useState(false);
  const [accountSaving, setAccountSaving] = useState(false);
  const [name, setName] = useState(tx.name);
  const [amount, setAmount] = useState(formatInputAmount(String(tx.amount), locale));
  const [category, setCategory] = useState(tx.category);
  const [year, setYear] = useState(tx.jalaliYear);
  const [month, setMonth] = useState(tx.jalaliMonth);
  const [day, setDay] = useState(tx.jalaliDay);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const custom = useTxCategories();
  const categories = [
    ...(type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES),
    ...[...custom.values()].filter((item) => item.type === type).map((item) => item.id),
  ];

  useEffect(() => {
    setStep("details");
    setAccountId(tx.accountId ?? null);
    setToAccountId(tx.toAccountId ?? null);
    setAddingAccount(false);
    setName(tx.name);
    setAmount(formatInputAmount(String(tx.amount), locale));
    setCategory(tx.category);
    setYear(tx.jalaliYear);
    setMonth(tx.jalaliMonth);
    setDay(tx.jalaliDay);
    setCalendarOpen(false);
  }, [tx, locale]);

  const saveTx = useMutation({
    mutationFn: () =>
      api(`/api/transactions/${tx.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          type,
          name: type === "transfer" ? name.trim() || dict.transferBetweenAccounts : name,
          amount: parseAmount(amount),
          category,
          year,
          month,
          day,
          accountId,
          toAccountId: type === "transfer" ? toAccountId : null,
        }),
      }),
    onSuccess: async () => {
      persistLastAccountId(accountId);
      await invalidateTransactionQueries(queryClient);
      onSaved();
    },
    onError: () => onError(dict.error),
  });

  function pickCategory(id: string) {
    setCategory(id);
    setStep("details");
  }

  function goBack() {
    if (step === "newCategory") setStep("category");
    else if (step === "category") setStep("details");
    else onClose();
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (parseAmount(amount) <= 0 || !year || !month || !day || (type !== "transfer" && !name.trim())) {
      onError(dict.required);
      return;
    }
    if (type === "transfer" && (!accountId || !toAccountId || accountId === toAccountId)) {
      onError(accountId && toAccountId ? dict.sameAccountTransfer : dict.required);
      return;
    }
    saveTx.mutate();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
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
        <div className="mb-4 flex items-center gap-3">
          <BackButton onClick={goBack} />
          <div>
            <p className="text-lg font-bold">{dict.editTransaction}</p>
            <p className="muted text-sm">
              {step === "newCategory" ? dict.newCategory : step === "category" ? dict.pickTxCategory : dict.txDetails}
            </p>
          </div>
        </div>
        {step === "newCategory" && type !== "transfer" ? (
          <NewTxCategoryStep type={type} onCreated={pickCategory} />
        ) : step === "category" ? (
          <TxCategoryStep
            categories={categories}
            category={category}
            dict={dict}
            onPick={pickCategory}
            onNew={() => setStep("newCategory")}
          />
        ) : (
          <div className="space-y-4">
            <TxDetailsStep
              dict={dict}
              locale={locale}
              name={name}
              amount={amount}
              category={category}
              isInstallment={false}
              today={today}
              year={year}
              month={month}
              day={day}
              calendarOpen={calendarOpen}
              schedule={[]}
              saving={saveTx.isPending}
              step={0}
              provider={null}
              planType={null}
              onName={setName}
              onAmount={setAmount}
              onOpenCategory={() => {
                setCalendarOpen(false);
                setStep("category");
              }}
              onCalendarOpen={setCalendarOpen}
              onDate={(next) => {
                setYear(next.year);
                setMonth(next.month);
                setDay(next.day);
              }}
              onSubmit={onSubmit}
              txType={type}
              accounts={accounts}
              accountId={accountId}
              toAccountId={toAccountId}
              hideBalances={hideBalances}
              originalTx={tx}
              onAccountId={setAccountId}
              onToAccountId={setToAccountId}
              onAddAccount={() => setAddingAccount(true)}
            />
          </div>
        )}
      </div>
      {addingAccount ? (
        <BankAccountDialog title={dict.addBankAccount} pending={accountSaving} onClose={() => setAddingAccount(false)}>
          <BankAccountForm
            pending={accountSaving}
            error={null}
            submitLabel={dict.save}
            onSubmit={async (input: BankAccountInput) => {
              setAccountSaving(true);
              try {
                const result = await api<{ account: { id: string } }>("/api/bank-accounts", {
                  method: "POST",
                  body: JSON.stringify(input),
                });
                await queryClient.invalidateQueries({ queryKey: queryKeys.bankAccounts });
                setAccountId(result.account.id);
                setAddingAccount(false);
              } catch {
                onError(dict.error);
              } finally {
                setAccountSaving(false);
              }
            }}
            onClose={() => setAddingAccount(false)}
          />
        </BankAccountDialog>
      ) : null}
    </div>
  );
}
