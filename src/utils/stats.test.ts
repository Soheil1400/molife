import { describe, expect, it } from "vitest";
import { categoryTransactions, spentRatio, statsYears } from "@/utils/stats";

describe("stats helpers", () => {
  it("builds a year list around today and selected year", () => {
    expect(statsYears(1405, [1403], 1402)).toEqual([1405, 1404, 1403, 1402]);
  });

  it("caps spent ratio at 1", () => {
    expect(spentRatio(100, 40)).toBe(0.4);
    expect(spentRatio(100, 140)).toBe(1);
    expect(spentRatio(0, 20)).toBe(1);
  });

  it("keeps only the selected category and type", () => {
    const transactions = [
      { id: "1", category: "daily", type: "expense" },
      { id: "2", category: "daily", type: "income" },
      { id: "3", category: "cafe", type: "expense" },
    ];
    expect(categoryTransactions(transactions, "daily", "expense")).toEqual([
      { id: "1", category: "daily", type: "expense" },
    ]);
  });
});
