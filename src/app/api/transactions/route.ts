import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { recordedTransactions } from "@/server/recorded-transactions";
import { canUseTransactionCategory } from "@/server/transaction-categories";
import { applyBalanceDeltas, ownedAccountId, resolvePostedAccountId } from "@/server/tx-ledger";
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

function parseType(value: unknown) {
  if (value === "income" || value === "expense" || value === "transfer") return value;
  return "expense";
}

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const year = Number(searchParams.get("year"));
  const month = Number(searchParams.get("month"));
  const type = searchParams.get("type");
  const accountId = searchParams.get("accountId");

  const transactions = await prisma.transaction.findMany({
    where: {
      userId: user.userId,
      AND: [
        recordedTransactions,
        ...(accountId ? [{ OR: [{ accountId }, { toAccountId: accountId }] }] : []),
      ],
      ...(Number.isFinite(year) && year > 0 ? { jalaliYear: year } : {}),
      ...(Number.isFinite(month) && month > 0 ? { jalaliMonth: month } : {}),
      ...(type === "income" || type === "expense" || type === "transfer" ? { type } : {}),
    },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  return Response.json({ transactions });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const type = parseType(body?.type);
  const amount = Math.round(Number(body?.amount));
  const quantity = Number(body?.quantity) > 0 ? Number(body.quantity) : 1;
  const parsed = parseDate(body ?? {});

  if (!Number.isFinite(amount) || amount <= 0) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  if (type === "transfer") {
    const fromAccountId = await ownedAccountId(user.userId, typeof body?.accountId === "string" ? body.accountId : null);
    const toAccountId = await ownedAccountId(user.userId, typeof body?.toAccountId === "string" ? body.toAccountId : null);
    if (!fromAccountId || !toAccountId || fromAccountId === toAccountId) {
      return Response.json({ error: "invalid" }, { status: 400 });
    }
    const name = String(body?.name ?? "").trim() || "انتقال بین حساب‌ها";
    const transaction = await prisma.$transaction(async (tx) => {
      const created = await tx.transaction.create({
        data: {
          userId: user.userId,
          type,
          name,
          amount,
          quantity: 1,
          category: "transfer",
          date: parsed.date,
          jalaliYear: parsed.year,
          jalaliMonth: parsed.month,
          jalaliDay: parsed.day,
          accountId: fromAccountId,
          toAccountId,
        },
      });
      await applyBalanceDeltas(tx, user.userId, created, 1);
      return created;
    });
    return Response.json({ transaction });
  }

  const name = String(body?.name ?? "").trim();
  const category = String(body?.category ?? "");
  if (!name || !(await canUseTransactionCategory(user.userId, type, category))) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const accountId = await resolvePostedAccountId(user.userId, body?.accountId);
  const transaction = await prisma.$transaction(async (tx) => {
    const created = await tx.transaction.create({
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
        accountId,
      },
    });
    await applyBalanceDeltas(tx, user.userId, created, 1);
    return created;
  });

  return Response.json({ transaction });
}
