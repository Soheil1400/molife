import { addJalaliMonths } from "@/utils/jalali";
import { splitAmount } from "@/utils/installments";
import type { LoanDue } from "@/model/loan";
import type { JalaliDate } from "@/model/installment";

export const MIN_LOAN_MONTHS = 1;
export const MAX_LOAN_MONTHS = 120;
export const MAX_LOAN_RATE = 50;

export function monthlyLoanPayment(
  principal: number,
  annualRatePercent: number,
  months: number,
) {
  if (principal <= 0 || months <= 0) return 0;
  const monthlyRate = annualRatePercent / 100 / 12;
  if (monthlyRate === 0) return principal / months;
  const factor = (1 + monthlyRate) ** months;
  return (principal * monthlyRate * factor) / (factor - 1);
}

export function buildLoanSchedule(
  principal: number,
  annualRatePercent: number,
  months: number,
  start: JalaliDate,
): LoanDue[] {
  if (
    principal <= 0 ||
    months < MIN_LOAN_MONTHS ||
    months > MAX_LOAN_MONTHS ||
    annualRatePercent < 0 ||
    annualRatePercent > MAX_LOAN_RATE
  ) {
    return [];
  }

  const payment = monthlyLoanPayment(principal, annualRatePercent, months);
  const total = Math.round(payment * months);
  const amounts = splitAmount(total, months);

  return amounts.map((amount, index) => {
    const date =
      index === 0
        ? start
        : addJalaliMonths(start.year, start.month, start.day, index);
    return {
      ...date,
      amount,
      index: index + 1,
    };
  });
}
