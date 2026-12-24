import type { LoanPlanRecord, LoanStatusSummary } from "@/model/loan";
import type { LoanTx } from "@/model/query";

export function splitLoanPayments(transactions: readonly LoanTx[]) {
  return {
    unpaid: transactions.filter(tx => !tx.loanPaidAt),
    paid: transactions.filter(tx => Boolean(tx.loanPaidAt)),
  };
}

export function summarizeLoans(
  plans: LoanPlanRecord[],
  transactions: LoanTx[],
): LoanStatusSummary {
  const items = plans.map((plan) => {
    const rows = transactions.filter((tx) => tx.loanPlanId === plan.id);
    const paidRows = rows.filter((tx) => Boolean(tx.loanPaidAt));
    const total = rows.reduce((sum, tx) => sum + tx.amount, 0);
    const paid = paidRows.reduce((sum, tx) => sum + tx.amount, 0);
    const remaining = Math.max(0, total - paid);
    const progress = total === 0 ? 0 : remaining === 0 ? 100 : Math.round((paid / total) * 100);
    return {
      ...plan,
      paid,
      remaining,
      total,
      paidCount: paidRows.length,
      progress,
    };
  });

  return {
    borrowed: plans.reduce((sum, plan) => sum + plan.principal, 0),
    paid: items.reduce((sum, item) => sum + item.paid, 0),
    remaining: items.reduce((sum, item) => sum + item.remaining, 0),
    items,
  };
}
