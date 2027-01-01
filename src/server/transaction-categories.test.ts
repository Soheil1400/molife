import { describe, expect, it, vi } from "vitest";
const { findUnique, findFirst } = vi.hoisted(() => ({ findUnique: vi.fn(), findFirst: vi.fn() }));
vi.mock("@/server/prisma", () => ({ prisma: { catalogPreference: { findUnique }, transactionCategory: { findFirst } } }));
import { canUseTransactionCategory } from "./transaction-categories";
describe("transaction category authorization", () => {
  it("accepts existing built-in IDs and valid global metadata for the correct type", async () => {
    expect(await canUseTransactionCategory("owner", "expense", "daily")).toBe(true);
    findUnique.mockResolvedValueOnce({ metadata: { fa: "حیوان خانگی", en: "Pets", icon: "heart", color: "#34d399" } });
    expect(await canUseTransactionCategory("owner", "expense", "global-pets")).toBe(true);
    expect(findUnique).toHaveBeenLastCalledWith(expect.objectContaining({ where: { scope_itemId: { scope: "expenseCategory", itemId: "global-pets" } } }));
    findUnique.mockResolvedValueOnce(null);
    expect(await canUseTransactionCategory("owner", "income", "global-pets")).toBe(false);
  });
  it("still scopes personal categories to their owner and type", async () => {
    findFirst.mockResolvedValueOnce(null);
    expect(await canUseTransactionCategory("owner", "income", "private-id")).toBe(false);
    expect(findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { id: "private-id", userId: "owner", type: "income" } }));
  });
});
