import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { canUseTransactionCategory } from "@/server/transaction-categories";
import { applyBalanceDeltas, resolvePostedAccountId } from "@/server/tx-ledger";
import { jalaliToDate } from "@/utils/jalali";
import {
  buildInstallmentSchedule,
  isInstallmentPlanType,
  isInstallmentProvider,
  paysFirstInstallmentImmediately,
} from "@/utils/installments";

export async function GET() {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const [transactions, plans] = await Promise.all([
    prisma.transaction.findMany({
      where: {
        userId: user.userId,
        installmentPlanId: { not: null },
      },
      orderBy: [{ date: "asc" }, { installmentIndex: "asc" }],
    }),
    prisma.installmentPlan.findMany({
      where: { userId: user.userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        provider: true,
        planType: true,
        name: true,
        totalAmount: true,
        purchaseYear: true,
        purchaseMonth: true,
        purchaseDay: true,
      },
    }),
  ]);

  return Response.json({ transactions, plans });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const amount = Math.round(Number(body?.amount));
  const category = String(body?.category ?? "");
  const provider = String(body?.provider ?? "");
  const planType = String(body?.planType ?? "");
  const year = Number(body?.year);
  const month = Number(body?.month);
  const day = Number(body?.day);

  if (
    !name ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    !isInstallmentProvider(provider) ||
    !isInstallmentPlanType(planType) ||
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    year < 1300 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    !(await canUseTransactionCategory(user.userId, "expense", category))
  ) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const schedule = buildInstallmentSchedule(
    provider,
    planType,
    { year, month, day },
    amount,
  );
  if (schedule.length === 0) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const accountId = await resolvePostedAccountId(user.userId, body?.accountId);
  const payFirstNow = paysFirstInstallmentImmediately(provider, planType);
  const now = new Date();
  const plan = await prisma.$transaction(async (tx) => {
    const created = await tx.installmentPlan.create({
      data: {
        userId: user.userId,
        provider,
        planType,
        name,
        totalAmount: amount,
        category,
        purchaseYear: year,
        purchaseMonth: month,
        purchaseDay: day,
        transactions: {
          create: schedule.map((item) => ({
            userId: user.userId,
            type: "expense",
            name,
            amount: item.amount,
            quantity: 1,
            category,
            date: jalaliToDate(item.year, item.month, item.day),
            jalaliYear: item.year,
            jalaliMonth: item.month,
            jalaliDay: item.day,
            installmentIndex: item.index,
            installmentCount: schedule.length,
            provider,
            planType,
            accountId,
            ...(payFirstNow && item.index === 1 ? { installmentPaidAt: now } : {}),
          })),
        },
      },
      include: { transactions: true },
    });
    if (payFirstNow) {
      const firstInstallment = created.transactions.find((item) => item.installmentIndex === 1);
      if (firstInstallment) {
        await applyBalanceDeltas(tx, user.userId, firstInstallment, 1);
      }
    }
    return created;
  });

  return Response.json({ plan });
}
