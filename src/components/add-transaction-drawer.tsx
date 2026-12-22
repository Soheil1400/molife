"use client";

import { FormEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  CreditCard,
  Hash,
  Tags,
  Type,
} from "lucide-react";
import { BackButton } from "@/components/back-button";
import { JalaliDateField } from "@/components/jalali-date-field";
import { ProviderIcon } from "@/components/provider-icon";
import { useApp } from "@/components/providers";
import { TxIcon } from "@/components/tx-icon";
import { api } from "@/lib/client";
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  INSTALLMENT_PROVIDERS,
  type InstallmentPlanType,
  type InstallmentProvider,
} from "@/lib/constants";
import {
  formatInputAmount,
  formatInputDecimal,
  formatPlainNumber,
  formatToman,
  parseAmount,
  parseDecimal,
} from "@/lib/format";
import {
  buildInstallmentSchedule,
  plansForProvider,
  PROVIDER_META,
} from "@/lib/installments";
import { monthLabel } from "@/lib/jalali";
import { useJalaliToday } from "@/lib/use-jalali-today";

type Snack = {
  text: string;
  tone: "ok" | "err" | "warn";
};

type StepKey = "type" | "payMethod" | "provider" | "plan" | "details" | "category";

export const TX_SAVED_EVENT = "mm:tx-saved";

const PLAN_LABEL: Record<InstallmentPlanType, "planSingle" | "planTwo" | "planThree" | "planFour" | "planFourStore" | "planFourOnline"> = {
  single: "planSingle",
  two: "planTwo",
  three: "planThree",
  four: "planFour",
  four_store: "planFourStore",
  four_online: "planFourOnline",
};

export function AddTransactionDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { dict, locale } = useApp();
  const today = useJalaliToday();
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);
  const [height, setHeight] = useState<number>();
  const [type, setType] = useState<"expense" | "income" | null>(null);
  const [payMethod, setPayMethod] = useState<"cash" | "installment" | null>(null);
  const [provider, setProvider] = useState<InstallmentProvider | null>(null);
  const [planType, setPlanType] = useState<InstallmentPlanType | null>(null);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [quantity, setQuantity] = useState(locale === "fa" ? "۱" : "1");
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [year, setYear] = useState<number | null>(null);
  const [month, setMonth] = useState<number | null>(null);
  const [day, setDay] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [snack, setSnack] = useState<Snack | null>(null);
  const stepRefs = useRef<Array<HTMLDivElement | HTMLFormElement | null>>([]);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const snackTimer = useRef<number | null>(null);
  const rtl = locale === "fa";
  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const isInstallment = type === "expense" && payMethod === "installment";

  const steps = useMemo<StepKey[]>(() => {
    if (type === "income") return ["type", "details", "category"];
    if (type === "expense" && payMethod === "cash") {
      return ["type", "payMethod", "details", "category"];
    }
    if (type === "expense" && payMethod === "installment") {
      if (provider === "torob") {
        return ["type", "payMethod", "provider", "details", "category"];
      }
      return ["type", "payMethod", "provider", "plan", "details", "category"];
    }
    if (type === "expense") return ["type", "payMethod"];
    return ["type"];
  }, [type, payMethod, provider]);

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
    setPayMethod(null);
    setProvider(null);
    setPlanType(null);
    setName("");
    setAmount("");
    setQuantity(locale === "fa" ? "۱" : "1");
    setCategory(EXPENSE_CATEGORIES[0]);
    setYear(today?.year ?? null);
    setMonth(today?.month ?? null);
    setDay(today?.day ?? null);
    setHeight(undefined);
    setSaving(false);
    setCalendarOpen(false);
  }

  useEffect(() => {
    if (!today) return;
    setYear((current) => current ?? today.year);
    setMonth((current) => current ?? today.month);
    setDay((current) => current ?? today.day);
  }, [today]);

  useEffect(() => {
    setQuantity((current) => formatInputDecimal(current, locale) || (locale === "fa" ? "۱" : "1"));
  }, [locale]);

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
    if (!mounted) return;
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
    step,
    type,
    payMethod,
    provider,
    planType,
    name,
    amount,
    quantity,
    category,
    year,
    month,
    day,
    locale,
    calendarOpen,
  ]);

  function closeDrawer() {
    onClose();
  }

  function goBack() {
    if (step === 0) {
      closeDrawer();
      return;
    }
    setCalendarOpen(false);
    setStep((current) => current - 1);
  }

  function goTo(next: StepKey) {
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
    if (!type || !name.trim() || parsedAmount <= 0 || !year || !month || !day) {
      showSnack(isInstallment && (!year || !month || !day) ? dict.dateRequired : dict.required, "warn");
      return;
    }
    if (isInstallment && (!provider || !planType)) {
      showSnack(dict.required, "warn");
      return;
    }
    setSaving(true);
    try {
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
          }),
        });
      } else {
        await api("/api/transactions", {
          method: "POST",
          body: JSON.stringify({
            type,
            name,
            amount: parsedAmount,
            quantity: parseDecimal(quantity) || 1,
            category,
            year,
            month,
            day,
          }),
        });
      }
      window.dispatchEvent(new Event(TX_SAVED_EVENT));
      closeDrawer();
      showSnack(dict.txAdded);
    } catch {
      showSnack(dict.error, "err");
    } finally {
      setSaving(false);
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
              : dict.txDetails;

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
            onClick={closeDrawer}
          />
          <div
            className={`relative w-full max-w-[430px] overflow-hidden rounded-t-[22px] border border-line bg-card px-4 pb-8 pt-3 shadow-[var(--shadow-nav)] transition-transform duration-300 ease-out ${
              visible ? "translate-y-0" : "translate-y-full"
            }`}
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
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
                  <div key={stepKey} className="h-full w-full shrink-0 overflow-y-auto">
                    {stepKey === "type" ? (
                      <div
                        ref={(node) => {
                          stepRefs.current[index] = node;
                        }}
                        className="grid grid-cols-2 gap-3"
                      >
                        <button
                          type="button"
                          className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-bg px-3 py-5"
                          onClick={() => {
                            setType("expense");
                            setPayMethod(null);
                            setProvider(null);
                            setPlanType(null);
                            setCategory(EXPENSE_CATEGORIES[0]);
                            setStep(1);
                          }}
                        >
                          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-danger/15 text-danger">
                            <ArrowUpRight size={24} />
                          </span>
                          <span className="font-semibold text-danger">{dict.expense}</span>
                        </button>
                        <button
                          type="button"
                          className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-bg px-3 py-5"
                          onClick={() => {
                            setType("income");
                            setPayMethod(null);
                            setProvider(null);
                            setPlanType(null);
                            setCategory(INCOME_CATEGORIES[0]);
                            setStep(1);
                          }}
                        >
                          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-income/15 text-income">
                            <ArrowDownLeft size={24} />
                          </span>
                          <span className="font-semibold text-income">{dict.income}</span>
                        </button>
                      </div>
                    ) : null}

                    {stepKey === "payMethod" ? (
                      <div
                        ref={(node) => {
                          stepRefs.current[index] = node;
                        }}
                        className="grid grid-cols-2 gap-3"
                      >
                        <button
                          type="button"
                          className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-bg px-3 py-5"
                          onClick={() => {
                            setPayMethod("cash");
                            setProvider(null);
                            setPlanType(null);
                            setStep(2);
                          }}
                        >
                          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/30 text-ink">
                            <Banknote size={24} />
                          </span>
                          <span className="font-semibold">{dict.cashPay}</span>
                        </button>
                        <button
                          type="button"
                          className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-bg px-3 py-5"
                          onClick={() => {
                            setPayMethod("installment");
                            setProvider(null);
                            setPlanType(null);
                            setStep(2);
                          }}
                        >
                          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-warning/15 text-warning">
                            <CreditCard size={24} />
                          </span>
                          <span className="font-semibold">{dict.installmentPay}</span>
                        </button>
                      </div>
                    ) : null}

                    {stepKey === "provider" ? (
                      <div
                        ref={(node) => {
                          stepRefs.current[index] = node;
                        }}
                        className="grid grid-cols-2 gap-3"
                      >
                        {INSTALLMENT_PROVIDERS.map((item) => {
                          const meta = PROVIDER_META[item];
                          return (
                            <button
                              key={item}
                              type="button"
                              className="flex flex-col items-center gap-3 rounded-2xl border px-3 py-5"
                              style={{
                                borderColor: meta.color,
                                backgroundColor: `${meta.color}18`,
                              }}
                              onClick={() => {
                                setProvider(item);
                                if (item === "torob") {
                                  setPlanType("four");
                                  setStep(3);
                                  return;
                                }
                                setPlanType(null);
                                setStep(3);
                              }}
                            >
                              <ProviderIcon provider={item} size={48} />
                              <span className="font-semibold" style={{ color: meta.color }}>
                                {dict[item]}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ) : null}

                    {stepKey === "plan" && provider ? (
                      <div
                        ref={(node) => {
                          stepRefs.current[index] = node;
                        }}
                        className="space-y-2"
                      >
                        {plansForProvider(provider).map((item) => {
                          const selected = item === planType;
                          const meta = PROVIDER_META[provider];
                          return (
                            <button
                              key={item}
                              type="button"
                              className="flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-start"
                              style={
                                selected
                                  ? {
                                      borderColor: meta.color,
                                      backgroundColor: meta.color,
                                      color: meta.ink,
                                    }
                                  : {
                                      borderColor: `${meta.color}55`,
                                      backgroundColor: `${meta.color}12`,
                                    }
                              }
                              onClick={() => {
                                setPlanType(item);
                                setStep(4);
                              }}
                            >
                              <ProviderIcon provider={provider} size={40} />
                              <span className="font-semibold">{dict[PLAN_LABEL[item]]}</span>
                            </button>
                          );
                        })}
                      </div>
                    ) : null}

                    {stepKey === "details" ? (
                      <form
                        ref={(node) => {
                          stepRefs.current[index] = node;
                        }}
                        className="space-y-4"
                        onSubmit={onSubmit}
                      >
                        <div className="grid grid-cols-2 gap-3">
                          <label className="block">
                            <span className="mb-2 flex items-center gap-2 text-sm muted">
                              <Type size={16} /> {dict.txName}
                            </span>
                            <input
                              className="w-full rounded-2xl border border-line bg-bg px-4 py-3 outline-none"
                              value={name}
                              onChange={(event) => setName(event.target.value)}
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
                              onChange={(event) =>
                                setAmount(formatInputAmount(event.target.value, locale))
                              }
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
                            onClick={() => {
                              setCalendarOpen(false);
                              goTo("category");
                            }}
                          >
                            <span className="flex items-center gap-2">
                              <TxIcon category={category} size={22} colored className="bg-transparent" />
                              <span className="font-semibold">
                                {dict[category as keyof typeof dict] as string}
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
                              onOpenChange={setCalendarOpen}
                              onChange={(next) => {
                                setYear(next.year);
                                setMonth(next.month);
                                setDay(next.day);
                              }}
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
                                onChange={(event) =>
                                  setQuantity(formatInputDecimal(event.target.value, locale))
                                }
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
                                onOpenChange={setCalendarOpen}
                                onChange={(next) => {
                                  setYear(next.year);
                                  setMonth(next.month);
                                  setDay(next.day);
                                }}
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
                                    {formatPlainNumber(item.day, locale)}{" "}
                                    {monthLabel(item.month, locale)}{" "}
                                    {formatPlainNumber(item.year, locale)}
                                  </span>
                                  <span className="font-semibold">
                                    {formatToman(item.amount, locale)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : null}
                        <button
                          className="accent-btn w-full rounded-lg py-3 font-semibold"
                          disabled={saving}
                        >
                          {saving ? dict.loading : dict.save}
                        </button>
                      </form>
                    ) : null}

                    {stepKey === "category" ? (
                      <div
                        ref={(node) => {
                          stepRefs.current[index] = node;
                        }}
                        className="space-y-2"
                      >
                        {categories.map((item) => {
                          const selected = item === category;
                          return (
                            <button
                              key={item}
                              type="button"
                              className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-start ${
                                selected
                                  ? "border-transparent accent-btn"
                                  : "border-line bg-bg"
                              }`}
                              onClick={() => {
                                setCategory(item);
                                goTo("details");
                              }}
                            >
                              <TxIcon
                                category={item}
                                size={40}
                                colored={!selected}
                                className={selected ? "bg-transparent" : "bg-card"}
                              />
                              <span className="font-semibold">
                                {dict[item as keyof typeof dict] as string}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {snack ? (
        <div
          className={`snackbar fixed top-6 left-1/2 z-50 w-max max-w-[min(calc(100%-2.5rem),280px)] -translate-x-1/2 rounded-xl px-3 py-2 text-center text-xs font-semibold text-white shadow-[var(--shadow-nav)] ${
            snack.tone === "err"
              ? "bg-danger"
              : snack.tone === "warn"
                ? "bg-warning"
                : "bg-income"
          }`}
          role="status"
        >
          {snack.text}
        </div>
      ) : null}
    </>
  );
}
