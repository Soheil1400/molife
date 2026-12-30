"use client";

import { NewTxCategoryStep } from "@/component/transaction/new-tx-category-step";
import { TxCategoryStep } from "@/component/transaction/tx-category-step";
import { TxDateStep } from "@/component/transaction/tx-date-step";
import { TxDetailsStep } from "@/component/transaction/tx-details-step";
import { TxPayMethodStep } from "@/component/transaction/tx-pay-method-step";
import { TxPlanStep } from "@/component/transaction/tx-plan-step";
import { TxProviderStep } from "@/component/transaction/tx-provider-step";
import { TxTypeStep } from "@/component/transaction/tx-type-step";
import type { AddTransactionFlow } from "@/component/transaction/use-add-transaction-flow";
import type { TxStepKey } from "@/model/ui";

export function AddTxStepContent({
  stepKey,
  flow,
  setRef,
}: {
  stepKey: TxStepKey;
  flow: AddTransactionFlow;
  setRef: (node: HTMLDivElement | HTMLFormElement | null) => void;
}) {
  const { dict, locale, hideBalances, accounts, today, step, currentStep, type } = flow;

  if (stepKey === "type") {
    return (
      <div ref={setRef}>
        <TxTypeStep
          dict={dict}
          onExpense={flow.pickExpense}
          onIncome={flow.pickIncome}
          onTransfer={flow.pickTransfer}
          onSmartPaste={() => flow.setSmartPasteOpen(true)}
        />
      </div>
    );
  }

  if (stepKey === "payMethod") {
    return (
      <div ref={setRef}>
        <TxPayMethodStep dict={dict} onCash={flow.pickCash} onInstallment={flow.pickInstallment} />
      </div>
    );
  }

  if (stepKey === "provider") {
    return (
      <div ref={setRef}>
        <TxProviderStep dict={dict} onPick={flow.pickProvider} />
      </div>
    );
  }

  if (stepKey === "plan" && flow.provider) {
    return (
      <div ref={setRef}>
        <TxPlanStep
          provider={flow.provider}
          planType={flow.planType}
          dict={dict}
          onPick={flow.pickPlan}
        />
      </div>
    );
  }

  if (stepKey === "details") {
    return (
      <div ref={setRef}>
        <TxDetailsStep
          dict={dict}
          locale={locale}
          name={flow.name}
          amount={flow.amount}
          category={flow.category}
          isInstallment={flow.isInstallment}
          today={today}
          year={flow.year}
          month={flow.month}
          day={flow.day}
          schedule={flow.schedule}
          saving={flow.saving}
          step={step}
          provider={flow.provider}
          planType={flow.planType}
          onName={flow.setName}
          onAmount={flow.setAmount}
          onOpenCategory={flow.openCategory}
          onOpenDate={flow.openDate}
          onDate={(next) => flow.pickDate(next)}
          onSubmit={flow.onSubmit}
          txType={type ?? "expense"}
          accounts={accounts}
          accountId={flow.accountId}
          toAccountId={flow.toAccountId}
          hideBalances={hideBalances}
          onAccountId={flow.setAccountId}
          onToAccountId={flow.setToAccountId}
          onAddAccount={() => flow.setAddingAccount(true)}
        />
      </div>
    );
  }

  if (stepKey === "date" && today && flow.year && flow.month && flow.day) {
    return (
      <div ref={setRef}>
        <TxDateStep
          year={flow.year}
          month={flow.month}
          day={flow.day}
          today={today}
          onPick={(next) => flow.pickDate(next, true)}
        />
      </div>
    );
  }

  if (stepKey === "category") {
    return (
      <div ref={setRef}>
        <TxCategoryStep
          categories={flow.categories}
          category={flow.category}
          dict={dict}
          onPick={flow.pickCategory}
          onNew={() => flow.goTo("newCategory")}
        />
      </div>
    );
  }

  if (stepKey === "newCategory" && currentStep === "newCategory" && type && type !== "transfer") {
    return (
      <div ref={setRef}>
        <NewTxCategoryStep type={type} onCreated={flow.pickCategory} />
      </div>
    );
  }

  return null;
}
