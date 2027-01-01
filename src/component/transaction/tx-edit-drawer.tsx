"use client";

import { FormEvent, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BackButton } from "@/component/back-button";
import { BankAccountDialog, BankAccountForm } from "@/component/bank-accounts/bank-account-dialog";
import { useApp } from "@/component/providers";
import { NewTxCategoryStep } from "@/component/transaction/new-tx-category-step";
import { useBuiltInCategories, useTxCategories } from "@/component/transaction/tx-category-provider";
import { TxCategoryStep } from "@/component/transaction/tx-category-step";
import { TxDateStep } from "@/component/transaction/tx-date-step";
import { TxDetailsStep } from "@/component/transaction/tx-details-step";
import { api } from "@/utils/client";
import { formatInputAmount, parseAmount } from "@/utils/format";
import { persistLastAccountId } from "@/utils/last-account";
import { bankAccountsQuery, invalidateTransactionQueries, queryKeys } from "@/utils/queries";
import { isLockedTx } from "@/utils/tx-meta";
import type { BankAccountInput } from "@/model/bank-account";
import { useJalaliToday } from "@/utils/use-jalali-today";
import type { Locale } from "@/model/constants";
import type { Dictionary } from "@/model/i18n";
import type { HomeTx } from "@/model/query";

type EditStep = "details" | "date" | "category" | "newCategory";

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
  const [step, setStep] = useState<EditStep>("details");
  const type = tx.type;
  const locked = isLockedTx(tx);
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
  const [height, setHeight] = useState<number>();
  const stepRefs = useRef<Partial<Record<EditStep, HTMLDivElement | null>>>({});
  const custom = useTxCategories();
  const builtIn = useBuiltInCategories();
  const rtl = locale === "fa";
  const categories = [
    ...(type === "income" ? builtIn.income : builtIn.expense),
    ...[...custom.values()].filter((item) => !item.isGlobal && item.type === type).map((item) => item.id),
  ];

  const steps = useMemo<EditStep[]>(() => {
    if (step === "date") return ["details", "date"];
    if (locked || type === "transfer") return ["details"];
    if (step === "newCategory") return ["details", "category", "newCategory"];
    return ["details", "category"];
  }, [locked, step, type]);
  const stepIndex = Math.max(0, steps.indexOf(step));

  const [syncedSource, setSyncedSource] = useState({ tx, locale });
  if (syncedSource.tx !== tx || syncedSource.locale !== locale) {
    setSyncedSource({ tx, locale });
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
  }

  useLayoutEffect(() => {
    const node = stepRefs.current[step];
    if (!node) return;
    const update = () => {
      const max = Math.round(window.innerHeight * 0.68);
      setHeight(Math.min(node.scrollHeight, max));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [step, name, amount, category, year, month, day, locale, visible, type]);

  const saveTx = useMutation({
    mutationFn: () =>
      api(`/api/transactions/${tx.id}`, {
        method: "PATCH",
        body: JSON.stringify(
          locked
            ? { year, month, day }
            : {
                type,
                name: type === "transfer" ? name.trim() || dict.transferBetweenAccounts : name,
                amount: parseAmount(amount),
                category,
                year,
                month,
                day,
                accountId,
                toAccountId: type === "transfer" ? toAccountId : null,
              },
        ),
      }),
    onSuccess: async () => {
      if (!locked) persistLastAccountId(accountId);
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
    else if (step === "category" || step === "date") setStep("details");
    else onClose();
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (locked) {
      if (!year || !month || !day) {
        onError(dict.required);
        return;
      }
      saveTx.mutate();
      return;
    }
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

  const subtitle =
    step === "newCategory"
      ? dict.newCategory
      : step === "category"
        ? dict.pickTxCategory
        : step === "date"
          ? dict.pickTxDate
          : dict.txDetails;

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
        className={`relative w-full max-w-[430px] overflow-hidden rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
        <div className="mb-4 flex items-center gap-3">
          <BackButton onClick={goBack} />
          <div>
            <p className="text-lg font-bold">{dict.editTransaction}</p>
            <p className="muted text-sm">{subtitle}</p>
          </div>
        </div>
        <div
          className="overflow-hidden transition-[height] duration-300 ease-out"
          style={{ height, maxHeight: "68dvh" }}
        >
          <div
            className="flex h-full transition-transform duration-300 ease-out"
            style={{
              alignItems: "flex-start",
              transform: `translateX(${rtl ? stepIndex * 100 : -stepIndex * 100}%)`,
            }}
          >
            {steps.map((stepKey) => (
              <div
                key={stepKey}
                className="h-full w-full shrink-0 overflow-y-auto"
                inert={step === stepKey ? undefined : true}
              >
                <div
                  ref={(node) => {
                    stepRefs.current[stepKey] = node;
                  }}
                >
                  {stepKey === "details" ? (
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
                      schedule={[]}
                      saving={saveTx.isPending}
                      step={0}
                      provider={null}
                      planType={null}
                      onName={setName}
                      onAmount={setAmount}
                      onOpenCategory={() => setStep("category")}
                      onOpenDate={() => setStep("date")}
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
                      locked={locked}
                      onAccountId={setAccountId}
                      onToAccountId={setToAccountId}
                      onAddAccount={() => setAddingAccount(true)}
                    />
                  ) : null}
                  {stepKey === "date" && today ? (
                    <TxDateStep
                      year={year}
                      month={month}
                      day={day}
                      today={today}
                      onPick={(next) => {
                        setYear(next.year);
                        setMonth(next.month);
                        setDay(next.day);
                        setStep("details");
                      }}
                    />
                  ) : null}
                  {stepKey === "category" ? (
                    <TxCategoryStep
                      categories={categories}
                      category={category}
                      dict={dict}
                      onPick={pickCategory}
                      onNew={() => setStep("newCategory")}
                    />
                  ) : null}
                  {stepKey === "newCategory" && type !== "transfer" ? (
                    <NewTxCategoryStep type={type} onCreated={pickCategory} />
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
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
