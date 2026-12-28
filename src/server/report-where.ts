import type { Prisma } from "@/generated/prisma/client";
import type { ReportDate } from "@/utils/report-range";
import { recordedTransactions } from "@/server/recorded-transactions";

// Compare actual stored Jalali fields, avoiding server timezone boundaries.
export function reportWhere(userId: string, start: ReportDate, end: ReportDate): Prisma.TransactionWhereInput {
  return {
    userId,
    type: { in: ["income", "expense"] },
    AND: [
      recordedTransactions,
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
    ],
  };
}
