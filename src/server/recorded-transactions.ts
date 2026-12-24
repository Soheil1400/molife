import type { Prisma } from "@/generated/prisma/client";

// Scheduled loan rows are liabilities, not expenses until explicitly paid.
// Ordinary transactions and installment purchases retain their existing behavior.
export const recordedTransactions = {
  OR: [{ loanPlanId: null }, { loanPaidAt: { not: null } }],
} satisfies Prisma.TransactionWhereInput;
