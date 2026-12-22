import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from "@/utils/constants";
import { getJalaliParts, jalaliToDate } from "@/utils/jalali";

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
  if (existing.installmentPlanId || existing.loanPlanId) {
    return Response.json({ error: "locked" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const type = body?.type === "income" ? "income" : body?.type === "expense" ? "expense" : existing.type;
  const name = String(body?.name ?? existing.name).trim();
  const amount = Math.round(Number(body?.amount ?? existing.amount));
  const quantity = Number(body?.quantity ?? existing.quantity) || 1;
  const category = String(body?.category ?? existing.category);
  const allowed = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  if (!name || amount <= 0 || !allowed.includes(category as never)) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const today = getJalaliParts();
  const year = Number(body?.year) || existing.jalaliYear || today.year;
  const month = Number(body?.month) || existing.jalaliMonth || today.month;
  const day = Number(body?.day) || existing.jalaliDay || today.day;

  const transaction = await prisma.transaction.update({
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
    },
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
  await prisma.transaction.delete({ where: { id } });
  return Response.json({ ok: true });
}
