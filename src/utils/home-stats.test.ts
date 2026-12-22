import { describe, expect, it } from "vitest";
import { sumByType } from "@/utils/home";
import { spentRatio, statsYears } from "@/utils/stats";
import type { HomeTx } from "@/model/query";

const txs: HomeTx[] = [
  {
    id: "1",
    type: "income",
    name: "حقوق",
    amount: 100,
    category: "salary",
    jalaliYear: 1405,
    jalaliMonth: 10,
    jalaliDay: 1,
    provider: null,
    installmentIndex: null,
    installmentCount: null,
    loanPlanId: null,
  },
  {
    id: "2",
    type: "expense",
    name: "نان",
    amount: 40,
    category: "daily",
    jalaliYear: 1405,
    jalaliMonth: 10,
    jalaliDay: 2,
    provider: null,
    installmentIndex: null,
    installmentCount: null,
    loanPlanId: null,
  },
];

describe("home and stats helpers", () => {
  it("sums income and expense separately", () => {
    expect(sumByType(txs, "income")).toBe(100);
    expect(sumByType(txs, "expense")).toBe(40);
  });

  it("builds year options and spent ratio", () => {
    expect(statsYears(1405, [1403], 1402)).toEqual([1405, 1404, 1403, 1402]);
    expect(spentRatio(100, 40)).toBe(0.4);
    expect(spentRatio(0, 10)).toBe(1);
    expect(spentRatio(0, 0)).toBe(0);
    expect(spentRatio(50, 80)).toBe(1);
  });
});
