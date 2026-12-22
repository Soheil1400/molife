import { describe, expect, it } from "vitest";
import { PLAN_LABEL, transactionSteps } from "@/utils/transaction-steps";
import { categoryColor } from "@/utils/category-colors";
import { t } from "@/utils/i18n";

describe("transaction steps and i18n", () => {
  it("builds the drawer flow for income, cash, and installments", () => {
    expect(transactionSteps(null, null, null)).toEqual(["type"]);
    expect(transactionSteps("income", null, null)).toEqual(["type", "details", "category"]);
    expect(transactionSteps("expense", "cash", null)).toEqual([
      "type",
      "payMethod",
      "details",
      "category",
    ]);
    expect(transactionSteps("expense", "installment", "snapp")).toEqual([
      "type",
      "payMethod",
      "provider",
      "plan",
      "details",
      "category",
    ]);
    expect(transactionSteps("expense", "installment", "torob")).toEqual([
      "type",
      "payMethod",
      "provider",
      "details",
      "category",
    ]);
  });

  it("maps plan labels, dictionaries, and category colors", () => {
    expect(PLAN_LABEL.four_store).toBe("planFourStore");
    expect(t("fa").appName).toBe("مدیر مالی");
    expect(t("en").appName).toBe("Money Manager");
    expect(categoryColor("daily")).toBe("#3b82f6");
    expect(categoryColor("unknown")).toBe("#94a3b8");
  });
});
