import {
  INSTALLMENT_PLAN_TYPES,
  INSTALLMENT_PROVIDERS,
  PROVIDER_PLANS,
  type InstallmentPlanType,
  type InstallmentProvider,
} from "./constants";
import { addJalaliMonths } from "./jalali";

import type { InstallmentDue, JalaliDate } from "@/model/installment";

export type { InstallmentDue, JalaliDate };

export const PROVIDER_META: Record<
  InstallmentProvider,
  { logo: string; color: string; ink: string }
> = {
  snapp: { logo: "/brands/snapp-pay.png", color: "#007DFA", ink: "#ffffff" },
  torob: { logo: "/brands/torob-pay.png", color: "#9CE76A", ink: "#003D01" },
  digipay: { logo: "/brands/digipay.svg", color: "#1159FC", ink: "#ffffff" },
  tara: { logo: "/brands/tara.svg", color: "#412985", ink: "#ffffff" },
};

export function isInstallmentProvider(value: string): value is InstallmentProvider {
  return INSTALLMENT_PROVIDERS.includes(value as InstallmentProvider);
}

export function isInstallmentPlanType(value: string): value is InstallmentPlanType {
  return INSTALLMENT_PLAN_TYPES.includes(value as InstallmentPlanType);
}

export function plansForProvider(provider: InstallmentProvider) {
  return PROVIDER_PLANS[provider];
}

export function paysFirstInstallmentImmediately(
  provider: InstallmentProvider,
  planType: InstallmentPlanType,
) {
  return (
    (provider === "digipay" && planType === "four_online") ||
    (provider === "snapp" && planType === "four_online") ||
    (provider === "torob" && planType === "four")
  );
}

export function splitAmount(total: number, count: number) {
  const base = Math.floor(total / count);
  const amounts = Array.from({ length: count }, () => base);
  amounts[count - 1] += total - base * count;
  return amounts;
}

function dues(
  dates: JalaliDate[],
  total: number,
): InstallmentDue[] {
  const amounts = splitAmount(total, dates.length);
  return dates.map((date, index) => ({
    ...date,
    amount: amounts[index],
    index: index + 1,
  }));
}

function firstOfMonthAfter(purchase: JalaliDate, delta: number): JalaliDate {
  return addJalaliMonths(purchase.year, purchase.month, 1, delta);
}

export function buildInstallmentSchedule(
  provider: InstallmentProvider,
  planType: InstallmentPlanType,
  purchase: JalaliDate,
  total: number,
): InstallmentDue[] {
  if (!PROVIDER_PLANS[provider].includes(planType) || total <= 0) {
    return [];
  }

  if (planType === "single") {
    return dues([firstOfMonthAfter(purchase, 1)], total);
  }

  if (provider === "tara" && planType === "two") {
    return dues(
      [
        addJalaliMonths(purchase.year, purchase.month, purchase.day, 1),
        addJalaliMonths(purchase.year, purchase.month, purchase.day, 2),
      ],
      total,
    );
  }

  if (provider === "tara" && planType === "three") {
    return dues(
      [1, 2, 3].map((delta) => firstOfMonthAfter(purchase, delta)),
      total,
    );
  }

  if (planType === "four_store") {
    return dues(
      [1, 2, 3, 4].map((delta) => firstOfMonthAfter(purchase, delta)),
      total,
    );
  }

  if (provider === "torob" && planType === "four") {
    return dues(
      [
        purchase,
        firstOfMonthAfter(purchase, 1),
        firstOfMonthAfter(purchase, 2),
        firstOfMonthAfter(purchase, 3),
      ],
      total,
    );
  }

  if (provider === "digipay" && planType === "four_online") {
    return dues(
      [
        purchase,
        firstOfMonthAfter(purchase, 1),
        firstOfMonthAfter(purchase, 2),
        firstOfMonthAfter(purchase, 3),
      ],
      total,
    );
  }

  if (provider === "snapp" && planType === "four_online") {
    const laterStart = purchase.day <= 15 ? 1 : 2;
    return dues(
      [
        purchase,
        firstOfMonthAfter(purchase, laterStart),
        firstOfMonthAfter(purchase, laterStart + 1),
        firstOfMonthAfter(purchase, laterStart + 2),
      ],
      total,
    );
  }

  return [];
}
