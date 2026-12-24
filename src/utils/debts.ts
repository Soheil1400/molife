import type { DebtDetails, DebtRecord } from "@/model/debt";
import { daysInJalaliMonth } from "@/utils/jalali";

export function parseDebtDetails(input: unknown): DebtDetails | null {
  if (!input || typeof input !== "object") return null;
  const { kind, name: rawName, amount, jalaliYear, jalaliMonth, jalaliDay } = input as Partial<DebtDetails>;
  const name = typeof rawName === "string" ? rawName.trim() : "";
  if (
    (kind !== "payable" && kind !== "receivable") ||
    !name || name.length > 100 ||
    typeof amount !== "number" || !Number.isSafeInteger(amount) || amount <= 0 ||
    typeof jalaliYear !== "number" || !Number.isInteger(jalaliYear) || jalaliYear < 1300 || jalaliYear > 1600 ||
    typeof jalaliMonth !== "number" || !Number.isInteger(jalaliMonth) || jalaliMonth < 1 || jalaliMonth > 12 ||
    typeof jalaliDay !== "number" || !Number.isInteger(jalaliDay) ||
    jalaliDay < 1 || jalaliDay > daysInJalaliMonth(jalaliYear, jalaliMonth)
  ) {
    return null;
  }
  return { kind, name, amount, jalaliYear, jalaliMonth, jalaliDay };
}

export function summarizeDebts(debts: readonly DebtRecord[]) {
  const summary = {
    payable: { total: 0, outstanding: 0 },
    receivable: { total: 0, outstanding: 0 },
  };
  for (const debt of debts) {
    summary[debt.kind].total += debt.amount;
    if (!debt.settledAt) summary[debt.kind].outstanding += debt.amount;
  }
  return summary;
}

export function groupDebts(debts: readonly DebtRecord[], showHistory: boolean) {
  const groups = new Map<number, { year: number; month: number; records: DebtRecord[] }>();
  for (const debt of debts) {
    if (Boolean(debt.settledAt) !== showHistory) continue;
    const { jalaliYear: year, jalaliMonth: month } = debt;
    const key = year * 100 + month;
    const group = groups.get(key);
    if (group) group.records.push(debt);
    else groups.set(key, { year, month, records: [debt] });
  }
  const direction = showHistory ? -1 : 1;
  return [...groups.entries()].sort(([a], [b]) => direction * (a - b)).map(([key, group]) => ({
    ...group,
    key,
    records: group.records.sort((a, b) => direction * (a.jalaliDay - b.jalaliDay)),
  }));
}
