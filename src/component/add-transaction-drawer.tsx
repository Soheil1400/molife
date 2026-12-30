"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BackButton } from "@/component/back-button";
import { BankAccountDialog, BankAccountForm } from "@/component/bank-accounts/bank-account-dialog";
import { Snackbar } from "@/component/snackbar";
import { AddTxStepContent } from "@/component/transaction/add-tx-step-content";
import { SmartPasteView } from "@/component/transaction/smart-paste-view";
import { useAddTransactionFlow } from "@/component/transaction/use-add-transaction-flow";

export function AddTransactionDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const flow = useAddTransactionFlow({ onClose });
  const { dict, locale, accounts, today, step, steps, currentStep, subtitle, type, rtl } = flow;
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [height, setHeight] = useState<number>();
  const stepRefs = useRef<Array<HTMLDivElement | HTMLFormElement | null>>([]);

  useEffect(() => {
    if (open) {
      let inner = 0;
      const outer = requestAnimationFrame(() => {
        flow.resetForm();
        setHeight(undefined);
        setMounted(true);
        inner = requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        cancelAnimationFrame(outer);
        cancelAnimationFrame(inner);
      };
    }
    const frame = requestAnimationFrame(() => setVisible(false));
    const timer = window.setTimeout(() => {
      setMounted(false);
      flow.resetForm();
      setHeight(undefined);
    }, 280);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
    // Open/close should not reset the form when today or locale updates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useLayoutEffect(() => {
    if (!mounted || flow.smartPasteOpen) return;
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
    flow.smartPasteOpen,
    step,
    type,
    flow.payMethod,
    flow.provider,
    flow.planType,
    flow.name,
    flow.amount,
    flow.category,
    flow.year,
    flow.month,
    flow.day,
    locale,
    flow.dateOpen,
  ]);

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
            onClick={type === "expense" && currentStep === "details" ? flow.goBack : onClose}
          />
          <div
            className={`relative w-full max-w-[430px] overflow-hidden rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
              visible ? "translate-y-0" : "translate-y-full"
            }`}
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
            {flow.smartPasteOpen && today ? (
              <div className="max-h-[78dvh] overflow-y-auto">
                <SmartPasteView
                  today={today}
                  accounts={accounts}
                  dict={dict}
                  locale={locale}
                  saving={flow.saving}
                  onBack={() => flow.setSmartPasteOpen(false)}
                  onSaveBatch={flow.onSaveBatch}
                />
              </div>
            ) : (
              <>
                <div className="mb-4 flex items-center gap-3">
                  {step > 0 ? <BackButton onClick={flow.goBack} /> : null}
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
                        <AddTxStepContent
                          stepKey={stepKey}
                          flow={flow}
                          setRef={(node) => {
                            stepRefs.current[index] = node;
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}

      {flow.addingAccount ? (
        <BankAccountDialog
          title={dict.addBankAccount}
          pending={flow.accountSaving}
          onClose={() => flow.setAddingAccount(false)}
        >
          <BankAccountForm
            pending={flow.accountSaving}
            error={null}
            submitLabel={dict.save}
            onSubmit={flow.onCreateAccount}
            onClose={() => flow.setAddingAccount(false)}
          />
        </BankAccountDialog>
      ) : null}

      {flow.snack ? <Snackbar snack={flow.snack} /> : null}
    </>
  );
}
