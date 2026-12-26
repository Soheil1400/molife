import { describe, expect, it } from "vitest";
import { balanceDeltas, exceedsBalance, previewBalanceAfter, restoredAccountBalance, shouldAffectBalance } from "@/utils/tx-ledger";

describe("transaction ledger", () => {
  it("builds signed balance changes for expense, income, and transfer", () => {
    expect(balanceDeltas({ type: "expense", amount: 200, accountId: "a" })).toEqual([{ accountId: "a", delta: BigInt(-200) }]);
    expect(balanceDeltas({ type: "income", amount: 200, accountId: "a" })).toEqual([{ accountId: "a", delta: BigInt(200) }]);
    expect(balanceDeltas({ type: "transfer", amount: 200, accountId: "a", toAccountId: "b" })).toEqual([
      { accountId: "a", delta: BigInt(-200) },
      { accountId: "b", delta: BigInt(200) },
    ]);
  });

  it("skips unpaid loan rows and transactions without an account", () => {
    expect(shouldAffectBalance({ type: "expense", amount: 10, accountId: "a", loanPlanId: "loan", loanPaidAt: null })).toBe(false);
    expect(shouldAffectBalance({ type: "expense", amount: 10, accountId: "a", installmentPlanId: "plan", installmentPaidAt: null })).toBe(false);
    expect(shouldAffectBalance({ type: "expense", amount: 10, accountId: "a", installmentPlanId: "plan", installmentPaidAt: "2026-12-25T10:00:00.000Z" })).toBe(true);
    expect(balanceDeltas({ type: "expense", amount: 10 })).toEqual([]);
  });

  it("previews the remaining balance and flags overdrafts without blocking", () => {
    expect(previewBalanceAfter("1000", "expense", 250)).toBe("750");
    expect(previewBalanceAfter("1000", "income", 250)).toBe("1250");
    expect(previewBalanceAfter("1000", "transfer", 250, "destination")).toBe("1250");
    expect(exceedsBalance("100", 150)).toBe(true);
    expect(exceedsBalance("100", 80)).toBe(false);
  });

  it("restores the previous transaction effect before previewing an edit", () => {
    expect(restoredAccountBalance("870000", "a", { type: "income", amount: 20000, accountId: "a" })).toBe("850000");
    expect(previewBalanceAfter("850000", "income", 30000)).toBe("880000");
  });
});
