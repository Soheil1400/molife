import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { parseDebtDetails } from "@/utils/debts";

export async function GET() {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const debts = await prisma.debt.findMany({
    where: { userId: user.userId },
    orderBy: [{ jalaliYear: "asc" }, { jalaliMonth: "asc" }, { jalaliDay: "asc" }, { createdAt: "desc" }],
    select: {
      id: true, kind: true, name: true, amount: true,
      jalaliYear: true, jalaliMonth: true, jalaliDay: true, settledAt: true,
    },
  });
  return Response.json({ debts }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const details = parseDebtDetails(await request.json().catch(() => null));
  if (!details) return Response.json({ error: "invalid" }, { status: 400 });

  const debt = await prisma.debt.create({ data: { ...details, userId: user.userId } });
  return Response.json({ id: debt.id }, { status: 201 });
}
