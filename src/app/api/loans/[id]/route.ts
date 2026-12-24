import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;

  const existing = await prisma.loanPlan.findFirst({
    where: { id, userId: user.userId },
  });
  if (!existing) return Response.json({ error: "notFound" }, { status: 404 });

  // Keep paid installments as recorded expenses; the FK detaches them from the deleted plan.
  await prisma.$transaction([
    prisma.transaction.deleteMany({
      where: { userId: user.userId, loanPlanId: id, loanPaidAt: null },
    }),
    prisma.loanPlan.delete({ where: { id } }),
  ]);

  return Response.json({ ok: true });
}
