import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { jalaliToDate } from "@/utils/jalali";
import { tehranReminderDate } from "@/utils/notification-rules";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const where = { id, userId: user.userId, loanPlanId: { not: null } };
  const existing = await prisma.transaction.findFirst({ where });
  if (!existing) return Response.json({ error: "notFound" }, { status: 404 });
  if (existing.loanPaidAt) return Response.json({ transaction: existing });

  const now = new Date();
  const paidDate = tehranReminderDate(now);

  // The existing schedule row becomes the expense. A conditional update keeps
  // repeat clicks, retries and simultaneous requests from recording it twice.
  await prisma.transaction.updateMany({
    where: { ...where, loanPaidAt: null },
    data: {
      loanPaidAt: now,
      loanDueDate: existing.date,
      ...paidDate,
      date: jalaliToDate(paidDate.jalaliYear, paidDate.jalaliMonth, paidDate.jalaliDay),
    },
  });
  const transaction = await prisma.transaction.findFirst({ where });
  if (!transaction) return Response.json({ error: "notFound" }, { status: 404 });
  return Response.json({ transaction });
}
