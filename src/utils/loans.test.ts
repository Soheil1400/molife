import { describe, expect, it } from "vitest";
import { BANK_SEED, LOAN_OFFER_SEED } from "@/server/loan-seed-catalog";
import { groupLoans } from "@/utils/loan-groups";
import { splitLoanPayments, summarizeLoans } from "@/utils/loan-status";
import { buildLoanSchedule, monthlyLoanPayment } from "@/utils/loans";
import type { LoanTx } from "@/model/query";

describe("loans", () => {
  it("lists every bank and the eight Credino offers", () => {
    expect(BANK_SEED.length).toBeGreaterThan(LOAN_OFFER_SEED.length);
    expect(LOAN_OFFER_SEED).toHaveLength(8);
    expect(BANK_SEED[0]?.id).toBe("blubank");
    expect(BANK_SEED.some((bank) => bank.id === "melli")).toBe(true);
    expect(BANK_SEED.some((bank) => (bank.id as string) === "snapp")).toBe(false);
  });

  it("builds a full repayment schedule through the last installment", () => {
    expect(monthlyLoanPayment(1_200_000, 0, 12)).toBe(100_000);
    const schedule = buildLoanSchedule(1_200_000, 0, 12, {
      year: 1405,
      month: 10,
      day: 5,
    });
    expect(schedule).toHaveLength(12);
    expect(schedule[0]).toMatchObject({ year: 1405, month: 10, day: 5, amount: 100_000, index: 1 });
    expect(schedule[11]).toMatchObject({ year: 1406, month: 9, index: 12 });
    expect(schedule.reduce((sum, item) => sum + item.amount, 0)).toBe(1_200_000);
  });

  it("groups monthly loan totals by bank", () => {
    const items: LoanTx[] = [
      {
        id: "a",
        name: "بانک ملی",
        amount: 100,
        jalaliYear: 1405,
        jalaliMonth: 10,
        jalaliDay: 1,
        provider: "melli",
        installmentIndex: 1,
        installmentCount: 12,
        loanPlanId: "loan-1",
        loanPaidAt: null,
      },
      {
        id: "b",
        name: "بانک ملت",
        amount: 50,
        jalaliYear: 1405,
        jalaliMonth: 10,
        jalaliDay: 1,
        provider: "mellat",
        installmentIndex: 1,
        installmentCount: 6,
        loanPlanId: "loan-2",
        loanPaidAt: null,
      },
    ];
    const groups = groupLoans(items, { year: 1405, month: 10 });
    expect(groups).toHaveLength(1);
    expect(groups[0]?.total).toBe(150);
    expect(groups[0]?.banks.map((item) => item.bank)).toEqual(["melli", "mellat"]);
  });

  it("marks a finished loan as 100 percent repaid", () => {
    const plans = [
        {
          id: "loan-1",
          bank: "melli",
          principal: 200,
          annualRate: 0,
          months: 2,
          monthlyPayment: 100,
          startYear: 1405,
          startMonth: 9,
          startDay: 1,
        },
      ];
    const payments: LoanTx[] = [
        {
          id: "a",
          name: "بانک ملی",
          amount: 100,
          jalaliYear: 1405,
          jalaliMonth: 9,
          jalaliDay: 1,
          provider: "melli",
          installmentIndex: 1,
          installmentCount: 2,
          loanPlanId: "loan-1",
          loanPaidAt: "2026-12-25T10:00:00.000Z",
        },
        {
          id: "b",
          name: "بانک ملی",
          amount: 100,
          jalaliYear: 1405,
          jalaliMonth: 10,
          jalaliDay: 1,
          provider: "melli",
          installmentIndex: 2,
          installmentCount: 2,
          loanPlanId: "loan-1",
          loanPaidAt: "2026-12-25T10:00:00.000Z",
        },
      ];
    const summary = summarizeLoans(plans, payments);
    expect(summary.borrowed).toBe(200);
    expect(summary.paid).toBe(200);
    expect(summary.remaining).toBe(0);
    expect(summary.items[0]?.progress).toBe(100);

    // An overdue installment remains unpaid until the user actually marks it paid.
    const mixed = payments.map((payment, index) => index === 0 ? { ...payment, loanPaidAt: null } : payment);
    const partlyPaid = summarizeLoans(plans, mixed);
    expect(partlyPaid.paid).toBe(100);
    expect(partlyPaid.remaining).toBe(100);
    expect(partlyPaid.items[0]?.paidCount).toBe(1);
    expect(splitLoanPayments(mixed).unpaid.map(tx => tx.id)).toEqual(["a"]);
    expect(splitLoanPayments(mixed).paid.map(tx => tx.id)).toEqual(["b"]);
  });
});
