"use client";

import { FormEvent, useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { BackButton } from "@/component/back-button";
import { NewTxCategoryStep } from "@/component/transaction/new-tx-category-step";
import { useTxCategories } from "@/component/transaction/tx-category-provider";
import { TxCategoryStep } from "@/component/transaction/tx-category-step";
import { TxDetailsStep } from "@/component/transaction/tx-details-step";
import { api } from "@/utils/client";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/utils/constants";
import { formatInputAmount, formatInputDecimal, parseAmount, parseDecimal } from "@/utils/format";
import { invalidateTransactionQueries } from "@/utils/queries";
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
  const [step, setStep] = useState<"details" | "category" | "newCategory">("details");
  const [type, setType] = useState<"income" | "expense">(tx.type);
  const [name, setName] = useState(tx.name);
  const [amount, setAmount] = useState(formatInputAmount(String(tx.amount), locale));
  const [quantity, setQuantity] = useState(
    formatInputDecimal(String(tx.quantity ?? 1), locale) || (locale === "fa" ? "۱" : "1"),
  );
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
    setType(tx.type);
    setName(tx.name);
    setAmount(formatInputAmount(String(tx.amount), locale));
    setQuantity(formatInputDecimal(String(tx.quantity ?? 1), locale) || (locale === "fa" ? "۱" : "1"));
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
          name,
          amount: parseAmount(amount),
          quantity: parseDecimal(quantity) || 1,
          category,
          year,
          month,
          day,
        }),
      }),
    onSuccess: async () => {
      await invalidateTransactionQueries(queryClient);
      onSaved();
    },
    onError: () => onError(dict.error),
  });

  function changeType(next: "income" | "expense") {
    setType(next);
    const allowed = next === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!allowed.includes(category as never) && custom.get(category)?.type !== next) {
      setCategory(allowed[0]);
    }
  }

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
    if (!name.trim() || parseAmount(amount) <= 0 || !year || !month || !day) {
      onError(dict.required);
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
        {step === "newCategory" ? (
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
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className={`rounded-lg py-2.5 text-sm font-semibold ${
                  type === "expense" ? "bg-danger text-white" : "bg-bg"
                }`}
                onClick={() => changeType("expense")}
              >
                {dict.expense}
              </button>
              <button
                type="button"
                className={`rounded-lg py-2.5 text-sm font-semibold ${
                  type === "income" ? "bg-income text-white" : "bg-bg"
                }`}
                onClick={() => changeType("income")}
              >
                {dict.income}
              </button>
            </div>
            <TxDetailsStep
              dict={dict}
              locale={locale}
              name={name}
              amount={amount}
              quantity={quantity}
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
              onQuantity={setQuantity}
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
            />
          </div>
        )}
      </div>
    </div>
  );
}
