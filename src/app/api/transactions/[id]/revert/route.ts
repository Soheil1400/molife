import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { applyBalanceDeltas } from "@/server/tx-ledger";
import { getJalaliParts } from "@/utils/jalali";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;

  const existing = await prisma.transaction.findFirst({
    where: { id, userId: user.userId },
  });
  if (!existing) return Response.json({ error: "notFound" }, { status: 404 });

  const isLoan = Boolean(existing.loanPlanId);
  const isInstallment = Boolean(existing.installmentPlanId);
  if (!isLoan && !isInstallment) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const refund = Boolean(body?.refund);

  if (isLoan) {
    if (!existing.loanPaidAt) return Response.json({ transaction: existing });
    const restoreDate = existing.loanDueDate ?? existing.date;
    const parts = getJalaliParts(restoreDate);

    const transaction = await prisma.$transaction(async (tx) => {
      const updated = await tx.transaction.updateMany({
        where: { id, userId: user.userId, loanPaidAt: { not: null } },
        data: {
          loanPaidAt: null,
          loanDueDate: null,
          date: restoreDate,
          jalaliYear: parts.year,
          jalaliMonth: parts.month,
          jalaliDay: parts.day,
        },
      });
      if (updated.count > 0 && refund) {
        await applyBalanceDeltas(tx, user.userId, existing, -1);
      }
      return tx.transaction.findFirst({ where: { id, userId: user.userId } });
    });

    return Response.json({ transaction });
  }

  if (!existing.installmentPaidAt) return Response.json({ transaction: existing });

  const transaction = await prisma.$transaction(async (tx) => {
    const updated = await tx.transaction.updateMany({
      where: { id, userId: user.userId, installmentPaidAt: { not: null } },
      data: { installmentPaidAt: null },
    });
    if (updated.count > 0 && refund) {
      await applyBalanceDeltas(tx, user.userId, existing, -1);
    }
    return tx.transaction.findFirst({ where: { id, userId: user.userId } });
  });

  return Response.json({ transaction });
}
