import { providerOrder } from "@/utils/installment-groups";
import type {
  InstallmentPlanRecord,
  InstallmentStatusItem,
  InstallmentStatusSummary,
} from "@/model/installment";
import type { InstallmentTx } from "@/model/query";

export function summarizeInstallments(
  plans: InstallmentPlanRecord[],
  transactions: InstallmentTx[],
): InstallmentStatusSummary {
  const byProvider = new Map<string, InstallmentStatusItem>();

  for (const plan of plans) {
    const rows = transactions.filter((tx) => tx.installmentPlanId === plan.id);
    const paidRows = rows.filter((tx) => Boolean(tx.installmentPaidAt));
    const total = rows.reduce((sum, tx) => sum + tx.amount, 0) || plan.totalAmount;
    const paid = paidRows.reduce((sum, tx) => sum + tx.amount, 0);
    const remaining = Math.max(0, total - paid);

    const existing = byProvider.get(plan.provider);
    if (existing) {
      existing.count += 1;
      existing.total += total;
      existing.paid += paid;
      existing.remaining += remaining;
    } else {
      byProvider.set(plan.provider, {
        provider: plan.provider,
        count: 1,
        paid,
        remaining,
        total,
        progress: 0,
      });
    }
  }

  const items = Array.from(byProvider.values())
    .map((item) => ({
      ...item,
      progress: item.total === 0 ? 0 : item.remaining === 0 ? 100 : Math.round((item.paid / item.total) * 100),
    }))
    .sort((a, b) => providerOrder(a.provider) - providerOrder(b.provider));

  return {
    total: items.reduce((sum, item) => sum + item.total, 0),
    paid: items.reduce((sum, item) => sum + item.paid, 0),
    remaining: items.reduce((sum, item) => sum + item.remaining, 0),
    items,
  };
}
