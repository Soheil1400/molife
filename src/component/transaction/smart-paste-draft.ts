import { formatPlainNumber } from "@/utils/format";
import type { ParsedSmsTransaction } from "@/utils/sms-parser";
import type { BankAccountRecord } from "@/model/bank-account";
import type { Locale } from "@/model/constants";

export type SmartPasteDraft = ParsedSmsTransaction & { accountId: string | null };
export type SmartPasteSaveItem = SmartPasteDraft & {
  category: string;
  title: string;
};

export type SmartPasteSlide =
  | { view: "paste" }
  | { view: "guide" }
  | { view: "category"; itemId: string }
  | { view: "newCategory"; itemId: string }
  | { view: "account"; itemId: string };

export function findMatchingAccountId(
  item: ParsedSmsTransaction,
  accounts: BankAccountRecord[],
): string | null {
  if (accounts.length === 0) return null;

  if (item.cardLastFour) {
    const byDigits = accounts.find(
      (acc) => acc.lastFourDigits && acc.lastFourDigits === item.cardLastFour,
    );
    if (byDigits) return byDigits.id;
  }

  if (item.bank) {
    const target = item.bank.toLowerCase();
    const bySlug = accounts.find((acc) => {
      const slug = acc.bankSlug.toLowerCase();
      return (
        slug === target ||
        (target === "blubank" && slug === "blu") ||
        (target === "blu" && slug === "blubank")
      );
    });
    if (bySlug) return bySlug.id;
  }

  return accounts.find((acc) => acc.isDefault)?.id ?? accounts[0]?.id ?? null;
}

export function formatAccountBalance(balance: string, locale: Locale): string {
  const num = Number(String(balance).replace(/[^\d.-]/g, ""));
  if (!Number.isFinite(num)) return balance;
  return formatPlainNumber(Math.round(num), locale);
}
