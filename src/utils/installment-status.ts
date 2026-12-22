import { isDueOrPast } from "@/utils/due-date";
import type { InstallmentPlanRecord, InstallmentStatusSummary } from "@/model/installment";
import type { InstallmentTx } from "@/model/query";

export function summarizeInstallments(
  plans: InstallmentPlanRecord[],
  transactions: InstallmentTx[],
  today: { year: number; month: number; day: number },
): InstallmentStatusSummary {
  const items = plans.map((plan) => {
    const rows = transactions.filter((tx) => tx.installmentPlanId === plan.id);
    const paidRows = rows.filter((tx) => isDueOrPast(tx, today));
    const total = rows.reduce((sum, tx) => sum + tx.amount, 0) || plan.totalAmount;
    const paid = paidRows.reduce((sum, tx) => sum + tx.amount, 0);
    const remaining = Math.max(0, total - paid);
    const progress = total === 0 ? 0 : remaining === 0 ? 100 : Math.round((paid / total) * 100);
    return {
      ...plan,
      paid,
      remaining,
      total,
      progress,
    };
  });

  return {
    total: items.reduce((sum, item) => sum + item.total, 0),
    paid: items.reduce((sum, item) => sum + item.paid, 0),
    remaining: items.reduce((sum, item) => sum + item.remaining, 0),
    items,
  };
}
