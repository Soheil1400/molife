import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { parseDebtDetails } from "@/utils/debts";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const where = { id, userId: user.userId };
  const body = await request.json().catch(() => null);
  if (typeof body?.settled === "boolean") {
    // Repeated requests leave the original settlement time intact.
    const { count } = await prisma.debt.updateMany({
      where: { ...where, settledAt: body.settled ? null : { not: null } },
      data: { settledAt: body.settled ? new Date() : null },
    });
    if (count || await prisma.debt.findFirst({ where, select: { id: true } })) {
      return Response.json({ ok: true });
    }
  } else {
    const details = parseDebtDetails(body);
    if (!details) return Response.json({ error: "invalid" }, { status: 400 });
    const { count } = await prisma.debt.updateMany({ where, data: details });
    if (count) return Response.json({ ok: true });
  }
  return Response.json({ error: "notFound" }, { status: 404 });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const { count } = await prisma.debt.deleteMany({ where: { id, userId: user.userId } });
  return count ? Response.json({ ok: true }) : Response.json({ error: "notFound" }, { status: 404 });
}
