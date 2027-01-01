"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useApp } from "@/component/providers";
import { useBuiltInCategories, useTxCategories } from "@/component/transaction/tx-category-provider";
import { api } from "@/utils/client";
import { EXPENSE_CATEGORIES } from "@/utils/constants";
import { parseAmount } from "@/utils/format";
import { buildInstallmentSchedule } from "@/utils/installments";
import { persistLastAccountId, pickDefaultAccountId, readLastAccountId } from "@/utils/last-account";
import { submitRecordedTransaction, submitRecordedTransactions } from "@/utils/offline/queue";
import { bankAccountsQuery, invalidateTransactionQueries, queryKeys } from "@/utils/queries";
import { transactionSteps } from "@/utils/transaction-steps";
import { useJalaliToday } from "@/utils/use-jalali-today";
import type { SmartPasteSaveItem } from "@/component/transaction/smart-paste-view";
import type { BankAccountInput } from "@/model/bank-account";
import type { InstallmentPlanType, InstallmentProvider } from "@/model/constants";
import type { PayMethod, Snack, TxStepKey } from "@/model/ui";

export type AddTxType = "expense" | "income" | "transfer";

export function useAddTransactionFlow({ onClose }: { onClose: () => void }) {
  const { dict, locale, hideBalances } = useApp();
  const accountsQuery = useQuery(bankAccountsQuery());
  const accounts = accountsQuery.data?.accounts ?? [];
  const today = useJalaliToday();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(0);
  const [type, setType] = useState<AddTxType | null>(null);
  const [smartPasteOpen, setSmartPasteOpen] = useState(false);
  const [accountId, setAccountId] = useState<string | null>(null);
  const [toAccountId, setToAccountId] = useState<string | null>(null);
  const [addingAccount, setAddingAccount] = useState(false);
  const [accountSaving, setAccountSaving] = useState(false);
  const [payMethod, setPayMethod] = useState<PayMethod | null>(null);
  const [provider, setProvider] = useState<InstallmentProvider | null>(null);
  const [planType, setPlanType] = useState<InstallmentPlanType | null>(null);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [year, setYear] = useState<number | null>(null);
  const [month, setMonth] = useState<number | null>(null);
  const [day, setDay] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [snack, setSnack] = useState<Snack | null>(null);
  const [dateOpen, setDateOpen] = useState(false);
  const snackTimer = useRef<number | null>(null);
  const rtl = locale === "fa";
  const custom = useTxCategories();
  const builtIn = useBuiltInCategories();
  const categories = [
    ...(type === "income" ? builtIn.income : builtIn.expense),
    ...[...custom.values()].filter((item) => !item.isGlobal && item.type === type).map((item) => item.id),
  ];
  const isInstallment = type === "expense" && payMethod === "installment";

  function applyDefaultAccount() {
    setAccountId((current) => current ?? pickDefaultAccountId(accounts, readLastAccountId()));
  }

  const baseSteps = useMemo<TxStepKey[]>(() => {
    const flow = transactionSteps(type, payMethod, provider);
    return flow.includes("category") ? [...flow, "newCategory"] : flow;
  }, [type, payMethod, provider]);

  const steps = useMemo<TxStepKey[]>(() => {
    if (!dateOpen) return baseSteps;
    const detailsIndex = baseSteps.indexOf("details");
    if (detailsIndex < 0) return baseSteps;
    const next = [...baseSteps];
    next.splice(detailsIndex + 1, 0, "date");
    return next;
  }, [baseSteps, dateOpen]);

  const currentStep = steps[step] ?? "type";

  function showSnack(text: string, tone: Snack["tone"] = "ok") {
    if (snackTimer.current) window.clearTimeout(snackTimer.current);
    setSnack({ text, tone });
    snackTimer.current = window.setTimeout(() => {
      setSnack(null);
      snackTimer.current = null;
    }, 3200);
  }

  function resetForm() {
    setStep(0);
    setType(null);
    setSmartPasteOpen(false);
    setAccountId(null);
    setToAccountId(null);
    setAddingAccount(false);
    setAccountSaving(false);
    setPayMethod(null);
    setProvider(null);
    setPlanType(null);
    setName("");
    setAmount("");
    setCategory(builtIn.expense[0] ?? "");
    setYear(today?.year ?? null);
    setMonth(today?.month ?? null);
    setDay(today?.day ?? null);
    setSaving(false);
    setDateOpen(false);
  }

  const effectiveYear = year ?? today?.year ?? null;
  const effectiveMonth = month ?? today?.month ?? null;
  const effectiveDay = day ?? today?.day ?? null;

  useEffect(() => {
    return () => {
      if (snackTimer.current) window.clearTimeout(snackTimer.current);
    };
  }, []);

  function detailsIndex() {
    return baseSteps.indexOf("details");
  }

  function openDate() {
    const index = detailsIndex();
    if (index < 0) return;
    setDateOpen(true);
    setStep(index + 1);
  }

  function closeDate() {
    const index = detailsIndex();
    setDateOpen(false);
    if (index >= 0) setStep(index);
  }

  function goBack() {
    if (smartPasteOpen) {
      setSmartPasteOpen(false);
      return;
    }
    if (currentStep === "date") {
      closeDate();
      return;
    }
    if (step === 0) {
      onClose();
      return;
    }
    setDateOpen(false);
    setStep((current) => current - 1);
  }

  function goTo(next: TxStepKey) {
    const index = steps.indexOf(next);
    if (index >= 0) setStep(index);
  }

  function pickCategory(id: string) {
    setCategory(id);
    goTo("details");
  }

  function openCategory() {
    setDateOpen(false);
    const index = baseSteps.indexOf("category");
    if (index >= 0) setStep(index);
  }

  function pickExpense() {
    setType("expense");
    setPayMethod(null);
    setProvider(null);
    setPlanType(null);
    setCategory(builtIn.expense[0] ?? "");
    setStep(1);
  }

  function pickIncome() {
    setType("income");
    setPayMethod(null);
    setProvider(null);
    setPlanType(null);
    setCategory(builtIn.income[0] ?? "");
    applyDefaultAccount();
    setStep(1);
  }

  function pickTransfer() {
    const nextFrom = pickDefaultAccountId(accounts, readLastAccountId());
    const nextTo = accounts.find((account) => account.id !== nextFrom)?.id ?? null;
    setType("transfer");
    setPayMethod(null);
    setProvider(null);
    setPlanType(null);
    setAccountId(nextFrom);
    setToAccountId(nextTo);
    setName("");
    setStep(1);
  }

  function pickCash() {
    setPayMethod("cash");
    setProvider(null);
    setPlanType(null);
    applyDefaultAccount();
    setStep(2);
  }

  function pickInstallment() {
    setPayMethod("installment");
    setProvider(null);
    setPlanType(null);
    applyDefaultAccount();
    setStep(2);
  }

  function pickProvider(item: InstallmentProvider) {
    setProvider(item);
    if (item === "torob") {
      setPlanType("four");
      setStep(3);
      return;
    }
    setPlanType(null);
    setStep(3);
  }

  function pickPlan(item: InstallmentPlanType) {
    setPlanType(item);
    setStep(4);
  }

  function pickDate(next: { year: number; month: number; day: number }, close = false) {
    setYear(next.year);
    setMonth(next.month);
    setDay(next.day);
    if (close) closeDate();
  }

  const parsedAmount = parseAmount(amount);
  const schedule =
    isInstallment && provider && planType && effectiveYear && effectiveMonth && effectiveDay && parsedAmount > 0
      ? buildInstallmentSchedule(provider, planType, { year: effectiveYear, month: effectiveMonth, day: effectiveDay }, parsedAmount)
      : [];

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!type || parsedAmount <= 0 || !effectiveYear || !effectiveMonth || !effectiveDay || (type !== "transfer" && !name.trim())) {
      showSnack(isInstallment && (!effectiveYear || !effectiveMonth || !effectiveDay) ? dict.dateRequired : dict.required, "warn");
      return;
    }
    if (type === "transfer" && (!accountId || !toAccountId || accountId === toAccountId)) {
      showSnack(accountId && toAccountId ? dict.sameAccountTransfer : dict.required, "warn");
      return;
    }
    if (isInstallment && (!provider || !planType)) {
      showSnack(dict.required, "warn");
      return;
    }
    setSaving(true);
    try {
      let queued = false;
      let confirmed = 0;
      if (isInstallment && provider && planType) {
        await api("/api/installments", {
          method: "POST",
          body: JSON.stringify({
            name,
            amount: parsedAmount,
            category,
            provider,
            planType,
            year: effectiveYear,
            month: effectiveMonth,
            day: effectiveDay,
            accountId,
          }),
        });
        persistLastAccountId(accountId);
      } else {
        const result = await submitRecordedTransaction({
          type,
          name: type === "transfer" ? name.trim() || dict.transferBetweenAccounts : name,
          amount: parsedAmount,
          quantity: 1,
          category,
          year: effectiveYear,
          month: effectiveMonth,
          day: effectiveDay,
          accountId,
          toAccountId: type === "transfer" ? toAccountId : undefined,
        });
        queued = result.queued;
        confirmed = result.confirmed;
        persistLastAccountId(accountId);
      }
      if (!queued || confirmed > 0) await invalidateTransactionQueries(queryClient);
      onClose();
      showSnack(queued ? (locale === "fa" ? "ذخیره شد؛ در انتظار همگام‌سازی" : "Saved; pending sync") : dict.txAdded);
    } catch {
      showSnack(dict.error, "err");
    } finally {
      setSaving(false);
    }
  }

  async function onSaveBatch(items: SmartPasteSaveItem[]) {
    setSaving(true);
    try {
      const { queued, confirmed } = await submitRecordedTransactions(
        items.map((item) => ({
          type: item.type,
          name: item.title,
          amount: item.amount,
          quantity: 1,
          category: item.category,
          year: item.jalaliYear,
          month: item.jalaliMonth,
          day: item.jalaliDay,
          accountId: item.accountId ?? null,
        })),
      );
      if (!queued || confirmed > 0) await invalidateTransactionQueries(queryClient);
      onClose();
      showSnack(queued ? (locale === "fa" ? "ذخیره شد؛ در انتظار همگام‌سازی" : "Saved; pending sync") : dict.txAdded);
    } catch {
      showSnack(dict.error, "err");
    } finally {
      setSaving(false);
    }
  }

  async function onCreateAccount(input: BankAccountInput) {
    setAccountSaving(true);
    try {
      const result = await api<{ account: { id: string } }>("/api/bank-accounts", {
        method: "POST",
        body: JSON.stringify(input),
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.bankAccounts });
      setAccountId(result.account.id);
      persistLastAccountId(result.account.id);
      setAddingAccount(false);
    } catch {
      showSnack(dict.error, "err");
    } finally {
      setAccountSaving(false);
    }
  }

  const subtitle =
    currentStep === "type"
      ? dict.pickTxType
      : currentStep === "payMethod"
        ? dict.pickPayMethod
        : currentStep === "provider"
          ? dict.pickProvider
          : currentStep === "plan"
            ? dict.pickPlanType
            : currentStep === "category"
              ? dict.pickTxCategory
              : currentStep === "date"
                ? dict.pickTxDate
                : currentStep === "newCategory"
                  ? dict.newCategory
                  : dict.txDetails;

  return {
    dict,
    locale,
    hideBalances,
    rtl,
    accounts,
    today,
    step,
    steps,
    currentStep,
    subtitle,
    type,
    smartPasteOpen,
    setSmartPasteOpen,
    accountId,
    setAccountId,
    toAccountId,
    setToAccountId,
    addingAccount,
    setAddingAccount,
    accountSaving,
    payMethod,
    provider,
    planType,
    name,
    setName,
    amount,
    setAmount,
    category,
    categories,
    year: effectiveYear,
    month: effectiveMonth,
    day: effectiveDay,
    isInstallment,
    schedule,
    saving,
    snack,
    dateOpen,
    resetForm,
    goBack,
    goTo,
    openDate,
    openCategory,
    pickCategory,
    pickExpense,
    pickIncome,
    pickTransfer,
    pickCash,
    pickInstallment,
    pickProvider,
    pickPlan,
    pickDate,
    onSubmit,
    onSaveBatch,
    onCreateAccount,
  };
}

export type AddTransactionFlow = ReturnType<typeof useAddTransactionFlow>;
