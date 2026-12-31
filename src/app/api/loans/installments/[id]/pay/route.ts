import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { resolvePaymentAccountId } from "@/server/payment-account";
import { applyBalanceDeltas } from "@/server/tx-ledger";
import { jalaliToDate } from "@/utils/jalali";
import { tehranReminderDate } from "@/utils/notification-rules";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const where = { id, userId: user.userId, loanPlanId: { not: null } };
  const existing = await prisma.transaction.findFirst({ where });
  if (!existing) return Response.json({ error: "notFound" }, { status: 404 });
  if (existing.loanPaidAt) return Response.json({ transaction: existing });

  const body = await request.json().catch(() => null);
  const now = new Date();
  const fallbackDate = tehranReminderDate(now);
  const rawYear = Number(body?.year);
  const rawMonth = Number(body?.month);
  const rawDay = Number(body?.day);
  const hasCustomDate =
    Number.isInteger(rawYear) &&
    Number.isInteger(rawMonth) &&
    Number.isInteger(rawDay) &&
    rawYear >= 1300 &&
    rawMonth >= 1 &&
    rawMonth <= 12 &&
    rawDay >= 1 &&
    rawDay <= 31;
  const paidDate = hasCustomDate
    ? { jalaliYear: rawYear, jalaliMonth: rawMonth, jalaliDay: rawDay }
    : fallbackDate;

  // The existing schedule row becomes the expense. A conditional update keeps
  // repeat clicks, retries and simultaneous requests from recording it twice.
  const result = await prisma.$transaction(async (tx) => {
    const resolved = await resolvePaymentAccountId(user.userId, existing.accountId, body, tx);
    if (!resolved.ok) return resolved;
    const updated = await tx.transaction.updateMany({
      where: { ...where, loanPaidAt: null },
      data: {
        loanPaidAt: now,
        loanDueDate: existing.date,
        accountId: resolved.accountId,
        ...paidDate,
        date: jalaliToDate(paidDate.jalaliYear, paidDate.jalaliMonth, paidDate.jalaliDay),
      },
    });
    const paid = await tx.transaction.findFirst({ where });
    if (updated.count > 0 && paid) await applyBalanceDeltas(tx, user.userId, paid, 1);
    return { transaction: paid };
  });
  if (!("transaction" in result)) return Response.json({ error: result.error }, { status: 400 });
  if (!result.transaction) return Response.json({ error: "notFound" }, { status: 404 });
  return Response.json({ transaction: result.transaction });
}
