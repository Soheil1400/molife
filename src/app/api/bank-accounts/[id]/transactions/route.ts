import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/require-user";
import { recordedTransactions } from "@/server/recorded-transactions";
import { parseJalaliQuery, resolveAccountTxRange } from "@/utils/account-tx-range";
import { jalaliRangeConditions } from "@/server/report-where";
import { parseReportRange, REPORT_PERIODS, type ReportPeriod } from "@/utils/report-range";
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
  const rawSkip = Number(searchParams.get("skip"));
  const skip = Number.isSafeInteger(rawSkip) && rawSkip >= 0 ? rawSkip : 0;
  const period = searchParams.get("range") ?? "all";
  const from = searchParams.get("from"), to = searchParams.get("to");
  const explicit = from !== null || to !== null;
  if (period !== "all" && !REPORT_PERIODS.includes(period as ReportPeriod)) {
    return Response.json({ error: "invalidRange" }, { status: 400 });
  }
  // The shared picker always sends the selected dates; older clients can still
  // request the current period or supply the legacy custom date fields.
  const selected = explicit ? parseReportRange(period, from, to) : null;
  if (explicit && !selected) return Response.json({ error: "invalidRange" }, { status: 400 });
  const legacy = !explicit && period !== "all" ? resolveAccountTxRange(period, getJalaliParts(), {
    from: parseJalaliQuery(searchParams.get("fromYear"), searchParams.get("fromMonth"), searchParams.get("fromDay")),
    to: parseJalaliQuery(searchParams.get("toYear"), searchParams.get("toMonth"), searchParams.get("toDay")),
  }) : null;
  if (!explicit && period !== "all" && !legacy) return Response.json({ error: "invalidRange" }, { status: 400 });
  const bounds = selected ? jalaliRangeConditions(selected.start, selected.end)
    : legacy ? jalaliRangeConditions(getJalaliParts(legacy.gte), getJalaliParts(legacy.lte)) : [];
  const ownership = { userId: user.userId, AND: [recordedTransactions, { OR: [{ accountId: id }, { toAccountId: id }] }] };

  const [rows, years] = await Promise.all([
    prisma.transaction.findMany({
      where: { userId: ownership.userId, AND: [...ownership.AND, ...bounds] },
      orderBy: [{ jalaliYear: "desc" }, { jalaliMonth: "desc" }, { jalaliDay: "desc" }, { createdAt: "desc" }, { id: "desc" }],
      skip,
      take: PAGE_SIZE + 1,
    }),
    skip === 0 ? prisma.transaction.findMany({
      where: ownership,
      distinct: ["jalaliYear"],
      select: { jalaliYear: true },
      orderBy: { jalaliYear: "desc" },
    }) : Promise.resolve(undefined),
  ]);
  return Response.json({
    transactions: rows.slice(0, PAGE_SIZE),
    hasMore: rows.length > PAGE_SIZE,
    ...(years ? { years: years.map(row => row.jalaliYear) } : {}),
  });
}
