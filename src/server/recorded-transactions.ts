import type { Prisma } from "@/generated/prisma/client";

// Scheduled loan and installment rows are liabilities until explicitly paid.
export const recordedTransactions = {
  OR: [
    { AND: [{ loanPlanId: null }, { installmentPlanId: null }] },
    { loanPlanId: { not: null }, loanPaidAt: { not: null } },
    { installmentPlanId: { not: null }, installmentPaidAt: { not: null } },
  ],
} satisfies Prisma.TransactionWhereInput;
