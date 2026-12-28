import type { Prisma } from "@/generated/prisma/client";
import type { ReportDate } from "@/utils/report-range";
import { recordedTransactions } from "@/server/recorded-transactions";

// Shared inclusive bounds on actual stored Jalali fields, independent of server timezone.
export function jalaliRangeConditions(start: ReportDate, end: ReportDate): Prisma.TransactionWhereInput[] {
  return [
      { OR: [
        { jalaliYear: { gt: start.year } },
        { jalaliYear: start.year, jalaliMonth: { gt: start.month } },
        { jalaliYear: start.year, jalaliMonth: start.month, jalaliDay: { gte: start.day } },
      ] },
      { OR: [
        { jalaliYear: { lt: end.year } },
        { jalaliYear: end.year, jalaliMonth: { lt: end.month } },
        { jalaliYear: end.year, jalaliMonth: end.month, jalaliDay: { lte: end.day } },
      ] },
  ];
}

export function reportWhere(userId: string, start: ReportDate, end: ReportDate): Prisma.TransactionWhereInput {
  return {
    userId,
    type: { in: ["income", "expense"] },
    AND: [recordedTransactions, ...jalaliRangeConditions(start, end)],
  };
}
