import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { getBankMap, isKnownBankId } from "@/server/loan-catalog";
import { defaultAccountId } from "@/server/tx-ledger";
import { jalaliToDate } from "@/utils/jalali";
import {
  MAX_LOAN_MONTHS,
  MAX_LOAN_RATE,
  MIN_LOAN_MONTHS,
  buildLoanSchedule,
  monthlyLoanPayment,
} from "@/utils/loans";

export async function GET() {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const [transactions, plans] = await Promise.all([
    prisma.transaction.findMany({
      where: {
        userId: user.userId,
        loanPlanId: { not: null },
      },
      orderBy: [{ date: "asc" }, { installmentIndex: "asc" }],
    }),
    prisma.loanPlan.findMany({
      where: { userId: user.userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        bank: true,
        principal: true,
        annualRate: true,
        months: true,
        monthlyPayment: true,
        startYear: true,
        startMonth: true,
        startDay: true,
      },
    }),
  ]);

  return Response.json({ transactions, plans });
}

export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const bank = String(body?.bank ?? "");
  const principal = Math.round(Number(body?.amount));
  const annualRate = Number(body?.rate);
  const months = Number(body?.months);
  const year = Number(body?.year);
  const month = Number(body?.month);
  const day = Number(body?.day);

  if (
    !(await isKnownBankId(bank)) ||
    !Number.isFinite(principal) ||
    principal <= 0 ||
    !Number.isFinite(annualRate) ||
    annualRate < 0 ||
    annualRate > MAX_LOAN_RATE ||
    !Number.isInteger(months) ||
    months < MIN_LOAN_MONTHS ||
    months > MAX_LOAN_MONTHS ||
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    year < 1300 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const schedule = buildLoanSchedule(principal, annualRate, months, {
    year,
    month,
    day,
  });
  if (schedule.length === 0) {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const banks = await getBankMap();
  const name = banks[bank]?.fa ?? bank;
  const monthlyPayment = schedule[0]?.amount ?? Math.round(monthlyLoanPayment(principal, annualRate, months));
  const accountId = await defaultAccountId(user.userId);

  const plan = await prisma.loanPlan.create({
    data: {
      userId: user.userId,
      bank,
      principal,
      annualRate,
      months,
      monthlyPayment,
      startYear: year,
      startMonth: month,
      startDay: day,
      transactions: {
        create: schedule.map((item) => ({
          userId: user.userId,
          type: "expense",
          name,
          amount: item.amount,
          quantity: 1,
          category: "loan",
          date: jalaliToDate(item.year, item.month, item.day),
          jalaliYear: item.year,
          jalaliMonth: item.month,
          jalaliDay: item.day,
          installmentIndex: item.index,
          installmentCount: schedule.length,
          provider: bank,
          accountId,
        })),
      },
    },
    include: { transactions: true },
  });

  return Response.json({ plan });
}
