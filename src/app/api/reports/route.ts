import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { recordedTransactions } from "@/server/recorded-transactions";
import { reportWhere } from "@/server/report-where";
import { parseReportRange, reportContains, reportTxDate, shiftReportRange } from "@/utils/report-range";
import type { ReportAmount } from "@/model/report";

export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const params = new URL(request.url).searchParams;
  const range = parseReportRange(params.get("period"), params.get("from"), params.get("to"));
  if (!range) return Response.json({ error: "invalidRange" }, { status: 400 });
  const previous = shiftReportRange(range, -1);
  const [rows, years] = await Promise.all([prisma.transaction.findMany({
    where: reportWhere(user.userId, previous.start, range.end),
    select: {
      id: true, type: true, name: true, amount: true, quantity: true, category: true,
      jalaliYear: true, jalaliMonth: true, jalaliDay: true, provider: true,
      installmentIndex: true, installmentCount: true, installmentPlanId: true,
      loanPlanId: true, accountId: true, toAccountId: true,
    },
    orderBy: [{ jalaliYear: "desc" }, { jalaliMonth: "desc" }, { jalaliDay: "desc" }, { createdAt: "desc" }],
  }), prisma.transaction.findMany({
    where: { userId: user.userId, ...recordedTransactions, type: { in: ["income", "expense"] } },
    distinct: ["jalaliYear"],
    select: { jalaliYear: true },
    orderBy: { jalaliYear: "desc" },
  })]);
  const transactions = rows.filter(row => reportContains(range, reportTxDate(row)));
  const totals = new Map<string, ReportAmount>();
  for (const row of rows) {
    if (!reportContains(previous, reportTxDate(row)) || (row.type !== "income" && row.type !== "expense")) continue;
    const key = JSON.stringify([row.type, row.category, row.accountId]);
    const old = totals.get(key);
    if (old) old.amount += row.amount;
    else totals.set(key, { type: row.type, category: row.category, accountId: row.accountId, amount: row.amount });
  }
  return Response.json({ transactions, previous: [...totals.values()], years: years.map(row => row.jalaliYear) });
}
