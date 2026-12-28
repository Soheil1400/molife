"use client";

import { FormEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BackButton } from "@/component/back-button";
import { BankAccountDialog, BankAccountForm } from "@/component/bank-accounts/bank-account-dialog";
import { useApp } from "@/component/providers";
import { Snackbar } from "@/component/snackbar";
import { NewTxCategoryStep } from "@/component/transaction/new-tx-category-step";
import { SmartPasteView } from "@/component/transaction/smart-paste-view";
import { useTxCategories } from "@/component/transaction/tx-category-provider";
import { TxCategoryStep } from "@/component/transaction/tx-category-step";
import { TxDateStep } from "@/component/transaction/tx-date-step";
import { TxDetailsStep } from "@/component/transaction/tx-details-step";
import { TxPayMethodStep } from "@/component/transaction/tx-pay-method-step";
import { TxPlanStep } from "@/component/transaction/tx-plan-step";
import { TxProviderStep } from "@/component/transaction/tx-provider-step";
import { TxTypeStep } from "@/component/transaction/tx-type-step";
import { api } from "@/utils/client";
import { submitRecordedTransaction, submitRecordedTransactions } from "@/utils/offline/queue";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/utils/constants";
import { parseAmount } from "@/utils/format";
import { buildInstallmentSchedule } from "@/utils/installments";
import { persistLastAccountId, pickDefaultAccountId, readLastAccountId } from "@/utils/last-account";
import { bankAccountsQuery, invalidateTransactionQueries, queryKeys } from "@/utils/queries";
import type { BankAccountInput } from "@/model/bank-account";
import { transactionSteps } from "@/utils/transaction-steps";
import { useJalaliToday } from "@/utils/use-jalali-today";
import type { InstallmentPlanType, InstallmentProvider } from "@/model/constants";
import type { PayMethod, Snack, TxStepKey } from "@/model/ui";

export function AddTransactionDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { dict, locale, hideBalances } = useApp();
  const accountsQuery = useQuery(bankAccountsQuery());
  const accounts = accountsQuery.data?.accounts ?? [];
  const today = useJalaliToday();
  const queryClient = useQueryClient();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const [height, setHeight] = useState<number>();
  const [type, setType] = useState<"expense" | "income" | "transfer" | null>(null);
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
  const stepRefs = useRef<Array<HTMLDivElement | HTMLFormElement | null>>([]);
  const [dateOpen, setDateOpen] = useState(false);
  const snackTimer = useRef<number | null>(null);
  const rtl = locale === "fa";
  const custom = useTxCategories();
  const categories = [
    ...(type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES),
    ...[...custom.values()].filter((item) => item.type === type).map((item) => item.id),
  ];
  const isInstallment = type === "expense" && payMethod === "installment";

  function applyDefaultAccount() {
    setAccountId((current) => current ?? pickDefaultAccountId(accounts, readLastAccountId()));
  }

  const baseSteps = useMemo<TxStepKey[]>(
    () => {
      const flow = transactionSteps(type, payMethod, provider);
      return flow.includes("category") ? [...flow, "newCategory"] : flow;
    },
    [type, payMethod, provider],
  );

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
    setCategory(EXPENSE_CATEGORIES[0]);
    setYear(today?.year ?? null);
    setMonth(today?.month ?? null);
    setDay(today?.day ?? null);
    setHeight(undefined);
    setSaving(false);
    setDateOpen(false);
  }

  useEffect(() => {
    if (!today) return;
    setYear((current) => current ?? today.year);
    setMonth((current) => current ?? today.month);
    setDay((current) => current ?? today.day);
  }, [today]);

  useEffect(() => {
    if (open) {
      resetForm();
      setMounted(true);
      requestAnimationFrame(() => setVisible(true));
      return;
    }
    setVisible(false);
    const timer = window.setTimeout(() => {
      setMounted(false);
      resetForm();
    }, 280);
    return () => window.clearTimeout(timer);
    // Open/close should not reset the form when today or locale updates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    return () => {
      if (snackTimer.current) window.clearTimeout(snackTimer.current);
    };
  }, []);

  useLayoutEffect(() => {
    if (!mounted || smartPasteOpen) return;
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
  }, [
    mounted,
    smartPasteOpen,
    step,
    type,
    payMethod,
    provider,
    planType,
    name,
    amount,
    category,
    year,
    month,
    day,
    locale,
    dateOpen,
  ]);

  function closeDrawer() {
    onClose();
  }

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
      closeDrawer();
      return;
    }
    setDateOpen(false);
    setStep((current) => current - 1);
  }

  function goTo(next: TxStepKey) {
    const index = steps.indexOf(next);
    if (index >= 0) setStep(index);
  }

  const parsedAmount = parseAmount(amount);
  const schedule =
    isInstallment && provider && planType && year && month && day && parsedAmount > 0
      ? buildInstallmentSchedule(provider, planType, { year, month, day }, parsedAmount)
      : [];

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!type || parsedAmount <= 0 || !year || !month || !day || (type !== "transfer" && !name.trim())) {
      showSnack(isInstallment && (!year || !month || !day) ? dict.dateRequired : dict.required, "warn");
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
            year,
            month,
            day,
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
            year,
            month,
            day,
            accountId,
            toAccountId: type === "transfer" ? toAccountId : undefined,
        });
        queued = result.queued;
        confirmed = result.confirmed;
        persistLastAccountId(accountId);
      }
      if (!queued || confirmed > 0) await invalidateTransactionQueries(queryClient);
      closeDrawer();
      showSnack(queued ? (locale === "fa" ? "ذخیره شد؛ در انتظار همگام‌سازی" : "Saved; pending sync") : dict.txAdded);
    } catch {
      showSnack(dict.error, "err");
    } finally {
      setSaving(false);
    }
  }

  function pickCategory(id: string) {
    setCategory(id);
    goTo("details");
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
                : currentStep === "newCategory" ? dict.newCategory : dict.txDetails;

  return (
    <>
      {mounted ? (
        <div className="fixed inset-0 z-40 flex items-end justify-center">
          <button
            type="button"
            className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${
              visible ? "opacity-100" : "opacity-0"
            }`}
            aria-label={dict.cancel}
            onClick={type === "expense" && currentStep === "details" ? goBack : closeDrawer}
          />
          <div
            className={`relative w-full max-w-[430px] overflow-hidden rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
              visible ? "translate-y-0" : "translate-y-full"
            }`}
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
            {smartPasteOpen && today ? (
              <div className="max-h-[78dvh] overflow-y-auto">
                <SmartPasteView
                  today={today}
                  accounts={accounts}
                  dict={dict}
                  locale={locale}
                  saving={saving}
                  onBack={() => setSmartPasteOpen(false)}
                  onSaveBatch={async (items) => {
                    setSaving(true);
                    try {
                      const { queued, confirmed } = await submitRecordedTransactions(items.map(item => ({
                        type: item.type,
                        name: item.title,
                        amount: item.amount,
                        quantity: 1,
                        category: item.category,
                        year: item.jalaliYear,
                        month: item.jalaliMonth,
                        day: item.jalaliDay,
                        accountId: item.accountId ?? null,
                      })));
                      if (!queued || confirmed > 0) await invalidateTransactionQueries(queryClient);
                      closeDrawer();
                      showSnack(queued ? (locale === "fa" ? "ذخیره شد؛ در انتظار همگام‌سازی" : "Saved; pending sync") : dict.txAdded);
                    } catch {
                      showSnack(dict.error, "err");
                    } finally {
                      setSaving(false);
                    }
                  }}
                />
              </div>
            ) : (
              <>
                <div className="mb-4 flex items-center gap-3">
                  {step > 0 ? <BackButton onClick={goBack} /> : null}
                  <div>
                    <p className="text-lg font-bold">{dict.addTransaction}</p>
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
                      transform: `translateX(${rtl ? step * 100 : -step * 100}%)`,
                    }}
                  >
                    {steps.map((stepKey, index) => (
                      <div
                        key={stepKey}
                        className="h-full w-full shrink-0 overflow-y-auto"
                        inert={currentStep === stepKey ? undefined : true}
                      >
                        {stepKey === "type" ? (
                          <div
                            ref={(node) => {
                              stepRefs.current[index] = node;
                            }}
                          >
                            <TxTypeStep
                              dict={dict}
                              onExpense={() => {
                                setType("expense");
                                setPayMethod(null);
                                setProvider(null);
                                setPlanType(null);
                                setCategory(EXPENSE_CATEGORIES[0]);
                                setStep(1);
                              }}
                              onIncome={() => {
                                setType("income");
                                setPayMethod(null);
                                setProvider(null);
                                setPlanType(null);
                                setCategory(INCOME_CATEGORIES[0]);
                                applyDefaultAccount();
                                setStep(1);
                              }}
                              onTransfer={() => {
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
                              }}
                              onSmartPaste={() => setSmartPasteOpen(true)}
                            />
                          </div>
                        ) : null}

                        {stepKey === "payMethod" ? (
                          <div
                            ref={(node) => {
                              stepRefs.current[index] = node;
                            }}
                          >
                            <TxPayMethodStep
                              dict={dict}
                              onCash={() => {
                                setPayMethod("cash");
                                setProvider(null);
                                setPlanType(null);
                                applyDefaultAccount();
                                setStep(2);
                              }}
                              onInstallment={() => {
                                setPayMethod("installment");
                                setProvider(null);
                                setPlanType(null);
                                applyDefaultAccount();
                                setStep(2);
                              }}
                            />
                          </div>
                        ) : null}

                        {stepKey === "provider" ? (
                          <div
                            ref={(node) => {
                              stepRefs.current[index] = node;
                            }}
                          >
                            <TxProviderStep
                              dict={dict}
                              onPick={(item) => {
                                setProvider(item);
                                if (item === "torob") {
                                  setPlanType("four");
                                  setStep(3);
                                  return;
                                }
                                setPlanType(null);
                                setStep(3);
                              }}
                            />
                          </div>
                        ) : null}

                        {stepKey === "plan" && provider ? (
                          <div
                            ref={(node) => {
                              stepRefs.current[index] = node;
                            }}
                          >
                            <TxPlanStep
                              provider={provider}
                              planType={planType}
                              dict={dict}
                              onPick={(item) => {
                                setPlanType(item);
                                setStep(4);
                              }}
                            />
                          </div>
                        ) : null}

                        {stepKey === "details" ? (
                          <div
                            ref={(node) => {
                              stepRefs.current[index] = node;
                            }}
                          >
                            <TxDetailsStep
                              dict={dict}
                              locale={locale}
                              name={name}
                              amount={amount}
                              category={category}
                              isInstallment={isInstallment}
                              today={today}
                              year={year}
                              month={month}
                              day={day}
                              schedule={schedule}
                              saving={saving}
                              step={step}
                              provider={provider}
                              planType={planType}
                              onName={setName}
                              onAmount={setAmount}
                              onOpenCategory={() => {
                                setDateOpen(false);
                                const index = baseSteps.indexOf("category");
                                if (index >= 0) setStep(index);
                              }}
                              onOpenDate={openDate}
                              onDate={(next) => {
                                setYear(next.year);
                                setMonth(next.month);
                                setDay(next.day);
                              }}
                              onSubmit={onSubmit}
                              txType={type ?? "expense"}
                              accounts={accounts}
                              accountId={accountId}
                              toAccountId={toAccountId}
                              hideBalances={hideBalances}
                              onAccountId={setAccountId}
                              onToAccountId={setToAccountId}
                              onAddAccount={() => setAddingAccount(true)}
                            />
                          </div>
                        ) : null}

                        {stepKey === "date" && today && year && month && day ? (
                          <div
                            ref={(node) => {
                              stepRefs.current[index] = node;
                            }}
                          >
                            <TxDateStep
                              year={year}
                              month={month}
                              day={day}
                              today={today}
                              onPick={(next) => {
                                setYear(next.year);
                                setMonth(next.month);
                                setDay(next.day);
                                closeDate();
                              }}
                            />
                          </div>
                        ) : null}

                        {stepKey === "category" ? (
                          <div
                            ref={(node) => {
                              stepRefs.current[index] = node;
                            }}
                          >
                            <TxCategoryStep
                              categories={categories}
                              category={category}
                              dict={dict}
                              onPick={pickCategory}
                              onNew={() => goTo("newCategory")}
                            />
                          </div>
                        ) : null}
                        {stepKey === "newCategory" && currentStep === "newCategory" && type && type !== "transfer" ? (
                          <div ref={(node) => { stepRefs.current[index] = node; }}>
                            <NewTxCategoryStep type={type} onCreated={pickCategory} />
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}

      {addingAccount ? (
        <BankAccountDialog
          title={dict.addBankAccount}
          pending={accountSaving}
          onClose={() => setAddingAccount(false)}
        >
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
                persistLastAccountId(result.account.id);
                setAddingAccount(false);
              } catch {
                showSnack(dict.error, "err");
              } finally {
                setAccountSaving(false);
              }
            }}
            onClose={() => setAddingAccount(false)}
          />
        </BankAccountDialog>
      ) : null}

      {snack ? <Snackbar snack={snack} /> : null}
    </>
  );
}
