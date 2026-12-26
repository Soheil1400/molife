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
  resolvePaymentAccountId: vi.fn(async () => ({ ok: true, accountId: "acc-1" })),
}));
vi.mock("@/server/tx-ledger", () => ({
  applyBalanceDeltas: vi.fn(async () => undefined),
}));

const due = jalaliToDate(1405, 11, 12);
const context = { params: Promise.resolve({ id: "installment-1" }) };
const request = new Request("https://example.test/api/installments/installment-1/pay", {
  method: "POST",
  body: JSON.stringify({ accountId: "acc-1" }),
});

describe("confirm installment payment", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-25T21:15:00Z"));
    requireUser.mockResolvedValue({ userId: "owner" });
    vi.mocked(resolvePaymentAccountId).mockResolvedValue({ ok: true, accountId: "acc-1" });
    transaction.mockImplementation(async (callback: (tx: unknown) => unknown) => callback({
      transaction: { findFirst, updateMany },
      bankAccount: { findFirst: vi.fn() },
    }));
  });
  afterEach(() => vi.useRealTimers());

  it("marks the installment paid from the chosen account", async () => {
    const pending = { id: "installment-1", installmentPlanId: "plan", installmentPaidAt: null, date: due, amount: 100 };
    const paymentDate = tehranReminderDate(new Date());
    const paid = { ...pending, installmentPaidAt: new Date(), ...paymentDate, accountId: "acc-1" };
    findFirst.mockResolvedValueOnce(pending).mockResolvedValueOnce(paid);
    updateMany.mockResolvedValue({ count: 1 });
    const response = await POST(request, context);
    expect(response.status).toBe(200);
    expect(updateMany).toHaveBeenCalledExactlyOnceWith({
      where: { id: "installment-1", userId: "owner", installmentPlanId: { not: null }, installmentPaidAt: null },
      data: { installmentPaidAt: new Date(), accountId: "acc-1", date: jalaliToDate(paymentDate.jalaliYear, paymentDate.jalaliMonth, paymentDate.jalaliDay), ...paymentDate },
    });
  });

  it("returns an existing payment without modifying it again", async () => {
    findFirst.mockResolvedValue({ id: "installment-1", installmentPaidAt: new Date("2026-12-20T08:00:00Z") });
    expect((await POST(request, context)).status).toBe(200);
    expect(updateMany).not.toHaveBeenCalled();
  });
});
