import { describe, expect, it } from "vitest";
import {
  buildInstallmentSchedule,
  isInstallmentPlanType,
  isInstallmentProvider,
  paysFirstInstallmentImmediately,
  plansForProvider,
  splitAmount,
} from "@/utils/installments";
import { isPastDue } from "@/utils/due-date";
import { groupInstallments, monthStamp, providerOrder } from "@/utils/installment-groups";
import { summarizeInstallments } from "@/utils/installment-status";
import type { InstallmentTx } from "@/model/query";

describe("installments", () => {
  it("validates providers and plans", () => {
    expect(isInstallmentProvider("snapp")).toBe(true);
    expect(isInstallmentProvider("other")).toBe(false);
    expect(isInstallmentPlanType("four_online")).toBe(true);
    expect(plansForProvider("tara")).toEqual(["two", "three"]);
    expect(paysFirstInstallmentImmediately("digipay", "four_online")).toBe(true);
    expect(paysFirstInstallmentImmediately("snapp", "four_online")).toBe(true);
    expect(paysFirstInstallmentImmediately("torob", "four")).toBe(true);
    expect(paysFirstInstallmentImmediately("snapp", "four_store")).toBe(false);
    expect(paysFirstInstallmentImmediately("digipay", "single")).toBe(false);
    expect(paysFirstInstallmentImmediately("tara", "two")).toBe(false);
  });

  it("splits amounts and keeps the remainder on the last due", () => {
    expect(splitAmount(100, 3)).toEqual([33, 33, 34]);
  });

  it("builds provider schedules", () => {
    const purchase = { year: 1405, month: 9, day: 10 };
    const snappOnline = buildInstallmentSchedule("snapp", "four_online", purchase, 1000);
    expect(snappOnline).toHaveLength(4);
    expect(snappOnline[0]).toMatchObject({ year: 1405, month: 9, day: 10, amount: 250 });
    expect(snappOnline[1]).toMatchObject({ year: 1405, month: 10, day: 1 });

    const lateSnapp = buildInstallmentSchedule(
      "snapp",
      "four_online",
      { year: 1405, month: 9, day: 20 },
      1000,
    );
    expect(lateSnapp[1]).toMatchObject({ year: 1405, month: 11, day: 1 });

    const torob = buildInstallmentSchedule("torob", "four", purchase, 100);
    expect(torob[0]).toMatchObject({ year: 1405, month: 9, day: 10 });
    expect(buildInstallmentSchedule("tara", "four", purchase, 100)).toEqual([]);
  });

  it("groups installment months with overdue first", () => {
    const items: InstallmentTx[] = [
      {
        id: "a",
        name: "گوشی",
        amount: 100,
        jalaliYear: 1405,
        jalaliMonth: 8,
        jalaliDay: 1,
        provider: "tara",
        planType: "two",
        installmentIndex: 1,
        installmentCount: 2,
      },
      {
        id: "b",
        name: "لپتاپ",
        amount: 200,
        jalaliYear: 1405,
        jalaliMonth: 10,
        jalaliDay: 1,
        provider: "snapp",
        planType: "four_store",
        installmentIndex: 1,
        installmentCount: 4,
      },
    ];
    const groups = groupInstallments(items, { year: 1405, month: 10 });
    expect(groups.map((group) => group.key)).toEqual(["1405-8", "1405-10"]);
    expect(monthStamp(1405, 10)).toBeGreaterThan(monthStamp(1405, 8));
    expect(providerOrder("snapp")).toBeLessThan(providerOrder("tara"));
  });

  it("treats dates before today as overdue and counts only paid installments toward progress", () => {
    expect(isPastDue({ jalaliYear: 1405, jalaliMonth: 9, jalaliDay: 30 }, { year: 1405, month: 10, day: 1 })).toBe(true);
    expect(isPastDue({ jalaliYear: 1405, jalaliMonth: 10, jalaliDay: 1 }, { year: 1405, month: 10, day: 1 })).toBe(false);

    const summary = summarizeInstallments(
      [{ id: "plan-1", provider: "snapp", planType: "four_store", name: "لپتاپ", totalAmount: 200 }],
      [
        {
          id: "a",
          name: "لپتاپ",
          amount: 100,
          jalaliYear: 1405,
          jalaliMonth: 9,
          jalaliDay: 1,
          provider: "snapp",
          planType: "four_store",
          installmentIndex: 1,
          installmentCount: 2,
          installmentPlanId: "plan-1",
          installmentPaidAt: "2026-12-01T10:00:00.000Z",
        },
        {
          id: "b",
          name: "لپتاپ",
          amount: 100,
          jalaliYear: 1405,
          jalaliMonth: 10,
          jalaliDay: 1,
          provider: "snapp",
          planType: "four_store",
          installmentIndex: 2,
          installmentCount: 2,
          installmentPlanId: "plan-1",
          installmentPaidAt: null,
        },
      ],
    );
    expect(summary.paid).toBe(100);
    expect(summary.remaining).toBe(100);
    expect(summary.items[0]?.provider).toBe("snapp");
    expect(summary.items[0]?.progress).toBe(50);
  });

  it("groups multiple installment plans under the same provider into one status item", () => {
    const summary = summarizeInstallments(
      [
        { id: "plan-1", provider: "snapp", planType: "four_store", name: "خرید اول", totalAmount: 200 },
        { id: "plan-2", provider: "snapp", planType: "single", name: "خرید دوم", totalAmount: 300 },
        { id: "plan-3", provider: "tara", planType: "two", name: "خرید سوم", totalAmount: 100 },
      ],
      [
        {
          id: "a",
          name: "خرید اول",
          amount: 100,
          jalaliYear: 1405,
          jalaliMonth: 9,
          jalaliDay: 1,
          provider: "snapp",
          planType: "four_store",
          installmentIndex: 1,
          installmentCount: 2,
          installmentPlanId: "plan-1",
          installmentPaidAt: "2026-12-01T10:00:00.000Z",
        },
        {
          id: "b",
          name: "خرید اول",
          amount: 100,
          jalaliYear: 1405,
          jalaliMonth: 10,
          jalaliDay: 1,
          provider: "snapp",
          planType: "four_store",
          installmentIndex: 2,
          installmentCount: 2,
          installmentPlanId: "plan-1",
          installmentPaidAt: null,
        },
        {
          id: "c",
          name: "خرید دوم",
          amount: 300,
          jalaliYear: 1405,
          jalaliMonth: 10,
          jalaliDay: 15,
          provider: "snapp",
          planType: "single",
          installmentIndex: 1,
          installmentCount: 1,
          installmentPlanId: "plan-2",
          installmentPaidAt: null,
        },
      ],
    );

    expect(summary.items).toHaveLength(2);
    expect(summary.items[0]).toEqual({
      provider: "snapp",
      count: 2,
      total: 500,
      paid: 100,
      remaining: 400,
      progress: 20,
    });
    expect(summary.items[1]).toEqual({
      provider: "tara",
      count: 1,
      total: 100,
      paid: 0,
      remaining: 100,
      progress: 0,
    });
    expect(summary.total).toBe(600);
    expect(summary.paid).toBe(100);
    expect(summary.remaining).toBe(500);
  });
});
