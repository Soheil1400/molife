import { describe, expect, it } from "vitest";
import {
  buildInstallmentSchedule,
  isInstallmentPlanType,
  isInstallmentProvider,
  plansForProvider,
  splitAmount,
} from "@/utils/installments";
import { groupInstallments, monthStamp, providerOrder } from "@/utils/installment-groups";
import type { InstallmentTx } from "@/model/query";

describe("installments", () => {
  it("validates providers and plans", () => {
    expect(isInstallmentProvider("snapp")).toBe(true);
    expect(isInstallmentProvider("other")).toBe(false);
    expect(isInstallmentPlanType("four_online")).toBe(true);
    expect(plansForProvider("tara")).toEqual(["two", "three"]);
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
});
