import { monthStamp } from "@/utils/installment-groups";
import type { LoanMonthGroup } from "@/model/loan";
import type { LoanTx } from "@/model/query";

export function bankOrder(bank: string, bankIds: string[] = []) {
  const index = bankIds.indexOf(bank);
  return index === -1 ? bankIds.length : index;
}

export function groupLoans(
  transactions: LoanTx[],
  today: { year: number; month: number },
  bankIds: string[] = [],
): LoanMonthGroup[] {
  const map = new Map<string, LoanMonthGroup>();
  for (const tx of transactions) {
    const key = `${tx.jalaliYear}-${tx.jalaliMonth}`;
    const current = map.get(key) ?? {
      key,
      year: tx.jalaliYear,
      month: tx.jalaliMonth,
      banks: [],
      total: 0,
    };
    const bank = tx.provider ?? "other";
    let bankGroup = current.banks.find((item) => item.bank === bank);
    if (!bankGroup) {
      bankGroup = { bank, items: [], total: 0 };
      current.banks.push(bankGroup);
    }
    bankGroup.items.push(tx);
    bankGroup.total += tx.amount;
    current.total += tx.amount;
    map.set(key, current);
  }

  const all = Array.from(map.values())
    .map((group) => ({
      ...group,
      banks: group.banks.sort((a, b) => bankOrder(a.bank, bankIds) - bankOrder(b.bank, bankIds)),
    }))
    .sort((a, b) => monthStamp(a.year, a.month) - monthStamp(b.year, b.month));
  const todayStamp = monthStamp(today.year, today.month);
  const overdue = all.filter((group) => monthStamp(group.year, group.month) < todayStamp);
  const upcoming = all.filter((group) => monthStamp(group.year, group.month) >= todayStamp);
  return [...overdue, ...upcoming];
}
