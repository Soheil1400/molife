import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { canUseTransactionCategory } from "@/server/transaction-categories";
import { applyBalanceDeltas, ownedAccountId, resolvePostedAccountId } from "@/server/tx-ledger";
import { getJalaliParts, jalaliToDate } from "@/utils/jalali";

function parseType(value: unknown, fallback: string) {
  if (value === "income" || value === "expense" || value === "transfer") return value;
  if (fallback === "income" || fallback === "expense" || fallback === "transfer") return fallback;
  return "expense";
}

export async function PATCH(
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
  const body = await request.json().catch(() => null);
  const today = getJalaliParts();
  const year = Number(body?.year) || existing.jalaliYear || today.year;
  const month = Number(body?.month) || existing.jalaliMonth || today.month;
  const day = Number(body?.day) || existing.jalaliDay || today.day;

  if (existing.installmentPlanId || existing.loanPlanId) {
    if (
      !Number.isInteger(year) ||
      !Number.isInteger(month) ||
      !Number.isInteger(day) ||
      year < 1300 ||
      month < 1 ||
      month > 12 ||
      day < 1 ||
      day > 31
    ) {
      return Response.json({ error: "invalid" }, { status: 400 });
    }
    const transaction = await prisma.transaction.update({
      where: { id },
      data: {
        date: jalaliToDate(year, month, day),
        jalaliYear: year,
        jalaliMonth: month,
        jalaliDay: day,
      },
    });
    return Response.json({ transaction });
  }
  const type = parseType(body?.type, existing.type);
  const amount = Math.round(Number(body?.amount ?? existing.amount));
  const quantity = Number(body?.quantity ?? existing.quantity) || 1;
  if (amount <= 0) return Response.json({ error: "invalid" }, { status: 400 });

  if (type === "transfer") {
    const fromAccountId = await ownedAccountId(
      user.userId,
      typeof body?.accountId === "string" ? body.accountId : existing.accountId,
    );
    const toAccountId = await ownedAccountId(
      user.userId,
      typeof body?.toAccountId === "string" ? body.toAccountId : existing.toAccountId,
    );
    if (!fromAccountId || !toAccountId || fromAccountId === toAccountId) {
      return Response.json({ error: "invalid" }, { status: 400 });
    }
    const name = String(body?.name ?? existing.name).trim() || "انتقال بین حساب‌ها";
    const transaction = await prisma.$transaction(async (tx) => {
      await applyBalanceDeltas(tx, user.userId, existing, -1);
      const updated = await tx.transaction.update({
        where: { id },
        data: {
          type,
          name,
          amount,
          quantity: 1,
          category: "transfer",
          date: jalaliToDate(year, month, day),
          jalaliYear: year,
          jalaliMonth: month,
          jalaliDay: day,
          accountId: fromAccountId,
          toAccountId,
        },
      });
      await applyBalanceDeltas(tx, user.userId, updated, 1);
      return updated;
    });
    return Response.json({ transaction });
  }

  const name = String(body?.name ?? existing.name).trim();
  const category = String(body?.category ?? existing.category);
  if (!name || !(await canUseTransactionCategory(user.userId, type, category))) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const accountId = body && "accountId" in body
    ? await resolvePostedAccountId(user.userId, body.accountId)
    : existing.accountId;

  const transaction = await prisma.$transaction(async (tx) => {
    await applyBalanceDeltas(tx, user.userId, existing, -1);
    const updated = await tx.transaction.update({
      where: { id },
      data: {
        type,
        name,
        amount,
        quantity,
        category,
        date: jalaliToDate(year, month, day),
        jalaliYear: year,
        jalaliMonth: month,
        jalaliDay: day,
        accountId,
        toAccountId: null,
      },
    });
    await applyBalanceDeltas(tx, user.userId, updated, 1);
    return updated;
  });

  return Response.json({ transaction });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const existing = await prisma.transaction.findFirst({
    where: { id, userId: user.userId },
  });
  if (!existing) return Response.json({ error: "notFound" }, { status: 404 });
  if (existing.installmentPlanId || existing.loanPlanId) {
    return Response.json({ error: "locked" }, { status: 403 });
  }
  await prisma.$transaction(async (tx) => {
    await applyBalanceDeltas(tx, user.userId, existing, -1);
    await tx.transaction.delete({ where: { id } });
  });
  return Response.json({ ok: true });
}
