import { INSTALLMENT_PROVIDERS } from "@/utils/constants";
import type { InstallmentMonthGroup } from "@/model/installment";
import type { InstallmentTx } from "@/model/query";

export function monthStamp(year: number, month: number) {
  return year * 12 + month;
}

export function providerOrder(provider: string) {
  const index = INSTALLMENT_PROVIDERS.indexOf(
    provider as (typeof INSTALLMENT_PROVIDERS)[number],
  );
  return index === -1 ? INSTALLMENT_PROVIDERS.length : index;
}

export function groupInstallments(
  transactions: InstallmentTx[],
  today: { year: number; month: number },
): InstallmentMonthGroup[] {
  const map = new Map<string, InstallmentMonthGroup>();
  for (const tx of transactions) {
    const key = `${tx.jalaliYear}-${tx.jalaliMonth}`;
    const current = map.get(key) ?? {
      key,
      year: tx.jalaliYear,
      month: tx.jalaliMonth,
      providers: [],
      total: 0,
    };
    const provider = tx.provider ?? "other";
    let providerGroup = current.providers.find((item) => item.provider === provider);
    if (!providerGroup) {
      providerGroup = { provider, items: [], total: 0 };
      current.providers.push(providerGroup);
    }
    providerGroup.items.push(tx);
    providerGroup.total += tx.amount;
    current.total += tx.amount;
    map.set(key, current);
  }
  const all = Array.from(map.values())
    .map((group) => ({
      ...group,
      providers: group.providers.sort(
        (a, b) => providerOrder(a.provider) - providerOrder(b.provider),
      ),
    }))
    .sort((a, b) => monthStamp(a.year, a.month) - monthStamp(b.year, b.month));
  const todayStamp = monthStamp(today.year, today.month);
  const overdue = all.filter((group) => monthStamp(group.year, group.month) < todayStamp);
  const upcoming = all.filter((group) => monthStamp(group.year, group.month) >= todayStamp);
  return [...overdue, ...upcoming];
}
