import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { recordedTransactions } from "@/server/recorded-transactions";
import { getJalaliParts } from "@/utils/jalali";

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const today = getJalaliParts();
  const year = Number(searchParams.get("year")) || today.year;
  const monthParam = searchParams.get("month");
  const month = monthParam ? Number(monthParam) : 0;
  const accountId = searchParams.get("accountId");

  const transactions = await prisma.transaction.findMany({
    where: {
      userId: user.userId,
      ...recordedTransactions,
      type: { in: ["income", "expense"] },
      jalaliYear: year,
      ...(month > 0 ? { jalaliMonth: month } : {}),
      ...(accountId ? { accountId } : {}),
    },
  });

  const monthly = Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    income: 0,
    expense: 0,
  }));

  const categories: Record<string, number> = {};
  const incomeCategories: Record<string, number> = {};
  let income = 0;
  let expense = 0;

  for (const tx of transactions) {
    if (tx.type === "income") {
      income += tx.amount;
      monthly[tx.jalaliMonth - 1].income += tx.amount;
      incomeCategories[tx.category] = (incomeCategories[tx.category] ?? 0) + tx.amount;
    } else if (tx.type === "expense") {
      expense += tx.amount;
      monthly[tx.jalaliMonth - 1].expense += tx.amount;
      categories[tx.category] = (categories[tx.category] ?? 0) + tx.amount;
    }
  }

  const years = await prisma.transaction.findMany({
    where: { userId: user.userId, ...recordedTransactions, type: { in: ["income", "expense"] } },
    distinct: ["jalaliYear"],
    select: { jalaliYear: true },
    orderBy: { jalaliYear: "desc" },
  });

  return Response.json({
    year,
    month,
    income,
    expense,
    balance: income - expense,
    monthly,
    categories,
    incomeCategories,
    years: years.map((item) => item.jalaliYear),
    currentYear: today.year,
    currentMonth: today.month,
  });
}
