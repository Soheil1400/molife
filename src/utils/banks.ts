import type { Locale } from "@/model/constants";
import type { BankRecord } from "@/model/loan";

export function bankMap(banks: BankRecord[]) {
  return Object.fromEntries(banks.map((bank) => [bank.id, bank])) as Record<string, BankRecord>;
}

export function bankLabel(
  id: string,
  locale: Locale,
  banks: Record<string, BankRecord> | BankRecord[] = {},
) {
  const map = Array.isArray(banks) ? bankMap(banks) : banks;
  const bank = map[id];
  if (!bank) return id;
  return locale === "fa" ? bank.fa : bank.en;
}

export function bankLogo(id: string, banks: Record<string, BankRecord> | BankRecord[] = {}) {
  const map = Array.isArray(banks) ? bankMap(banks) : banks;
  return map[id]?.logo ?? null;
}
