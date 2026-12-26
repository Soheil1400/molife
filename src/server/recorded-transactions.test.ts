import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET as getTransactions } from "@/app/api/transactions/route";
import { GET as getStats } from "@/app/api/stats/route";
import { recordedTransactions } from "./recorded-transactions";

const { findMany } = vi.hoisted(() => ({ findMany: vi.fn() }));
vi.mock("@/server/require-user", () => ({ requireUser: async () => ({ userId: "owner" }) }));
vi.mock("@/server/prisma", () => ({ prisma: { transaction: { findMany } } }));
vi.mock("@/server/transaction-categories", () => ({ canUseTransactionCategory: vi.fn() }));

describe("recorded expense queries", () => {
  beforeEach(() => findMany.mockReset());

  it("excludes unpaid loan schedules from transaction history", async () => {
    findMany.mockResolvedValue([]);
    await getTransactions(new Request("https://example.test/api/transactions?year=1405&month=10"));
    expect(recordedTransactions.OR).toEqual([
      { AND: [{ loanPlanId: null }, { installmentPlanId: null }] },
      { loanPlanId: { not: null }, loanPaidAt: { not: null } },
      { installmentPlanId: { not: null }, installmentPaidAt: { not: null } },
    ]);
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { userId: "owner", jalaliYear: 1405, jalaliMonth: 10, AND: [recordedTransactions] },
    }));
  });

  it("uses the same filter in monthly/yearly statistics and records a paid installment under loan expenses", async () => {
    findMany.mockResolvedValueOnce([{ type: "expense", amount: 250, jalaliMonth: 10, category: "loan" }])
      .mockResolvedValueOnce([{ jalaliYear: 1405 }]);
    const response = await getStats(new Request("https://example.test/api/stats?year=1405&month=10"));
    expect(findMany).toHaveBeenNthCalledWith(1, { where: { userId: "owner", type: { in: ["income", "expense"] }, jalaliYear: 1405, jalaliMonth: 10, ...recordedTransactions } });
    expect(findMany).toHaveBeenNthCalledWith(2, expect.objectContaining({ where: { userId: "owner", type: { in: ["income", "expense"] }, ...recordedTransactions } }));
    const stats = await response.json();
    expect(stats.expense).toBe(250);
    expect(stats.categories.loan).toBe(250);
    expect(stats.monthly[9].expense).toBe(250);
  });
});
