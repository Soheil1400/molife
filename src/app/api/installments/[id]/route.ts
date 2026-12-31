import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { applyBalanceDeltas } from "@/server/tx-ledger";
import { splitAmount } from "@/utils/installments";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;

  const existing = await prisma.installmentPlan.findFirst({
    where: { id, userId: user.userId },
    include: {
      transactions: {
        where: { userId: user.userId },
        orderBy: [{ installmentIndex: "asc" }, { date: "asc" }],
      },
    },
  });
  if (!existing) return Response.json({ error: "notFound" }, { status: 404 });

  const body = await request.json().catch(() => null);
  const nextName =
    typeof body?.name === "string" && body.name.trim()
      ? body.name.trim()
      : existing.name;
  const rawAmount = body?.totalAmount === undefined ? existing.totalAmount : Math.round(Number(body.totalAmount));
  if (!nextName || !Number.isSafeInteger(rawAmount) || rawAmount <= 0 || rawAmount > 2147483647) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    const plan = await tx.installmentPlan.update({
      where: { id: existing.id },
      data: {
        name: nextName,
        totalAmount: rawAmount,
      },
    });

    const rows = existing.transactions;
    if (rows.length > 0) {
      const amounts = splitAmount(rawAmount, rows.length);
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const nextAmount = amounts[i];
        const amountChanged = nextAmount !== row.amount;
        const nameChanged = nextName !== row.name;
        if (!amountChanged && !nameChanged) continue;

        if (amountChanged && row.installmentPaidAt) {
          await applyBalanceDeltas(tx, user.userId, row, -1);
        }

        const updatedRow = await tx.transaction.update({
          where: { id: row.id },
          data: {
            name: nextName,
            amount: nextAmount,
          },
        });

        if (amountChanged && updatedRow.installmentPaidAt) {
          await applyBalanceDeltas(tx, user.userId, updatedRow, 1);
        }
      }
    }

    return plan;
  });

  return Response.json({ plan: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;

  const existing = await prisma.installmentPlan.findFirst({
    where: { id, userId: user.userId },
  });
  if (!existing) return Response.json({ error: "notFound" }, { status: 404 });

  // Keep paid installments as recorded expenses; the FK detaches them from the deleted plan.
  await prisma.$transaction([
    prisma.transaction.deleteMany({
      where: { userId: user.userId, installmentPlanId: id, installmentPaidAt: null },
    }),
    prisma.installmentPlan.delete({ where: { id } }),
  ]);

  return Response.json({ ok: true });
}
