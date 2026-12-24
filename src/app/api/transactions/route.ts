import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { recordedTransactions } from "@/server/recorded-transactions";
import { canUseTransactionCategory } from "@/server/transaction-categories";
import { getJalaliParts, jalaliToDate } from "@/utils/jalali";

function parseDate(body: {
  year?: number;
  month?: number;
  day?: number;
}) {
  const today = getJalaliParts();
  const year = Number(body.year) || today.year;
  const month = Number(body.month) || today.month;
  const day = Number(body.day) || today.day;
  return {
    year,
    month,
    day,
    date: jalaliToDate(year, month, day),
  };
}

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const year = Number(searchParams.get("year"));
  const month = Number(searchParams.get("month"));
  const type = searchParams.get("type");

  const transactions = await prisma.transaction.findMany({
    where: {
      userId: user.userId,
      ...recordedTransactions,
      ...(Number.isFinite(year) && year > 0 ? { jalaliYear: year } : {}),
      ...(Number.isFinite(month) && month > 0 ? { jalaliMonth: month } : {}),
      ...(type === "income" || type === "expense" ? { type } : {}),
    },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  return Response.json({ transactions });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const type = body?.type === "income" ? "income" : "expense";
  const name = String(body?.name ?? "").trim();
  const amount = Math.round(Number(body?.amount));
  const quantity = Number(body?.quantity) > 0 ? Number(body.quantity) : 1;
  const category = String(body?.category ?? "");

  if (!name || !Number.isFinite(amount) || amount <= 0 || !(await canUseTransactionCategory(user.userId, type, category))) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const parsed = parseDate(body ?? {});
  const transaction = await prisma.transaction.create({
    data: {
      userId: user.userId,
      type,
      name,
      amount,
      quantity,
      category,
      date: parsed.date,
      jalaliYear: parsed.year,
      jalaliMonth: parsed.month,
      jalaliDay: parsed.day,
    },
  });

  return Response.json({ transaction });
}
