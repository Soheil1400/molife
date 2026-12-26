import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { recordedTransactions } from "@/server/recorded-transactions";
import { parseJalaliQuery, resolveAccountTxRange } from "@/utils/account-tx-range";
import { getJalaliParts } from "@/utils/jalali";

const PAGE_SIZE = 20;

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const account = await prisma.bankAccount.findFirst({
    where: { id, userId: user.userId },
    select: { id: true },
  });
  if (!account) return Response.json({ error: "notFound" }, { status: 404 });

  const { searchParams } = new URL(request.url);
  const skip = Math.max(0, Number(searchParams.get("skip")) || 0);
  const range = resolveAccountTxRange(searchParams.get("range"), getJalaliParts(), {
    from: parseJalaliQuery(searchParams.get("fromYear"), searchParams.get("fromMonth"), searchParams.get("fromDay")),
    to: parseJalaliQuery(searchParams.get("toYear"), searchParams.get("toMonth"), searchParams.get("toDay")),
  });

  const rows = await prisma.transaction.findMany({
    where: {
      userId: user.userId,
      AND: [
        recordedTransactions,
        { OR: [{ accountId: id }, { toAccountId: id }] },
        ...(range ? [{ date: range }] : []),
      ],
    },
    orderBy: [{ jalaliYear: "desc" }, { jalaliMonth: "desc" }, { jalaliDay: "desc" }, { createdAt: "desc" }],
    skip,
    take: PAGE_SIZE + 1,
  });

  return Response.json({
    transactions: rows.slice(0, PAGE_SIZE),
    hasMore: rows.length > PAGE_SIZE,
  });
}
