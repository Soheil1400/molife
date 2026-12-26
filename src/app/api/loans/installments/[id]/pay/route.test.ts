import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";
import { resolvePaymentAccountId } from "@/server/payment-account";
import { tehranReminderDate } from "@/utils/notification-rules";
import { jalaliToDate } from "@/utils/jalali";

const { requireUser, findFirst, updateMany, transaction } = vi.hoisted(() => ({
  requireUser: vi.fn(), findFirst: vi.fn(), updateMany: vi.fn(), transaction: vi.fn(),
}));
vi.mock("@/server/require-user", () => ({ requireUser }));
vi.mock("@/server/prisma", () => ({
  prisma: {
    transaction: { findFirst, updateMany },
    bankAccount: { findFirst: vi.fn() },
    $transaction: transaction,
  },
}));
vi.mock("@/server/payment-account", () => ({
  resolvePaymentAccountId: vi.fn(async () => ({ accountId: null })),
}));
vi.mock("@/server/tx-ledger", () => ({
  applyBalanceDeltas: vi.fn(async () => undefined),
}));

const due = jalaliToDate(1405, 11, 12);
const context = { params: Promise.resolve({ id: "installment-1" }) };
const request = new Request("https://example.test/api/loans/installments/installment-1/pay", { method: "POST" });

describe("confirm loan payment", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-25T21:15:00Z"));
    requireUser.mockResolvedValue({ userId: "owner" });
    vi.mocked(resolvePaymentAccountId).mockResolvedValue({ ok: true, accountId: null });
    transaction.mockImplementation(async (callback: (tx: unknown) => unknown) => callback({
      transaction: { findFirst, updateMany },
      bankAccount: { findFirst: vi.fn() },
    }));
  });
  afterEach(() => vi.useRealTimers());

  it("marks the same expense row on the Tehran payment date and keeps its original due date", async () => {
    const pending = { id: "installment-1", loanPlanId: "plan", loanPaidAt: null, date: due, amount: 100 };
    const paymentDate = tehranReminderDate(new Date());
    const paid = { ...pending, loanPaidAt: new Date(), ...paymentDate };
    findFirst.mockResolvedValueOnce(pending).mockResolvedValueOnce(paid);
    updateMany.mockResolvedValue({ count: 1 });
    const response = await POST(request, context);
    expect(response.status).toBe(200);
    expect(updateMany).toHaveBeenCalledExactlyOnceWith({
      where: { id: "installment-1", userId: "owner", loanPlanId: { not: null }, loanPaidAt: null },
      data: { loanPaidAt: new Date(), loanDueDate: due, accountId: null, date: jalaliToDate(paymentDate.jalaliYear, paymentDate.jalaliMonth, paymentDate.jalaliDay), ...paymentDate },
    });
    expect((await response.json()).transaction.amount).toBe(100);
  });

  it("returns an existing payment without modifying it again", async () => {
    findFirst.mockResolvedValue({ id: "installment-1", loanPaidAt: new Date("2026-12-20T08:00:00Z") });
    expect((await POST(request, context)).status).toBe(200);
    expect(updateMany).not.toHaveBeenCalled();
  });

  it("does not allow paying another user's installment or an ordinary expense", async () => {
    findFirst.mockResolvedValue(null);
    expect((await POST(request, context)).status).toBe(404);
    expect(findFirst).toHaveBeenCalledWith({ where: { id: "installment-1", userId: "owner", loanPlanId: { not: null } } });
    expect(updateMany).not.toHaveBeenCalled();
  });

  it("rejects unauthenticated payments", async () => {
    requireUser.mockResolvedValue(null);
    expect((await POST(request, context)).status).toBe(401);
    expect(findFirst).not.toHaveBeenCalled();
  });
});
