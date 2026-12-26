import { isBankSlug } from "@/utils/bank-brands";
import { toLatinDigits } from "@/utils/format";
import type { BankAccountInput, BankAccountRecord } from "@/model/bank-account";

const MAX_BALANCE_DIGITS = 18;

export function parseBalanceDigits(value: unknown) {
  const digits = toLatinDigits(String(value ?? "")).replace(/[^\d]/g, "");
  if (!digits) return "0";
  const normalized = digits.replace(/^0+(?=\d)/, "");
  if (normalized.length > MAX_BALANCE_DIGITS) return null;
  return normalized;
}

export function parseLastFourDigits(value: unknown) {
  if (value == null || value === "") return null;
  const digits = toLatinDigits(String(value)).replace(/[^\d]/g, "");
  if (!digits) return null;
  return digits.length === 4 ? digits : undefined;
}

export function parseBankAccountInput(body: unknown): BankAccountInput | null {
  if (!body || typeof body !== "object") return null;
  const input = body as Record<string, unknown>;
  const bankSlug = String(input.bankSlug ?? "").trim();
  const name = String(input.name ?? "").trim();
  const balance = parseBalanceDigits(input.balance);
  const lastFourDigits = parseLastFourDigits(input.lastFourDigits);
  if (!isBankSlug(bankSlug) || !name || name.length > 40 || balance == null || lastFourDigits === undefined) {
    return null;
  }
  return {
    bankSlug,
    name,
    balance,
    lastFourDigits,
    isDefault: input.isDefault === true,
  };
}

export function serializeBankAccount(account: {
  id: string;
  bankSlug: string;
  name: string;
  balance: bigint;
  lastFourDigits: string | null;
  isDefault: boolean;
  sortOrder: number;
}): BankAccountRecord {
  return {
    id: account.id,
    bankSlug: account.bankSlug,
    name: account.name,
    balance: account.balance.toString(),
    lastFourDigits: account.lastFourDigits,
    isDefault: account.isDefault,
    sortOrder: account.sortOrder,
  };
}

export function sumBankBalances(accounts: Array<{ balance: string }>) {
  return accounts.reduce((total, account) => total + BigInt(account.balance || "0"), BigInt(0)).toString();
}

export function formatBankBalanceInput(value: string, locale: "fa" | "en") {
  const raw = toLatinDigits(value).replace(/[^\d]/g, "");
  if (!raw) return "";
  return formatBankBalance(raw.replace(/^0+(?=\d)/, ""), locale);
}

export function formatBankBalance(balance: string, locale: "fa" | "en") {
  const negative = String(balance ?? "").trim().startsWith("-");
  const digits = parseBalanceDigits(String(balance ?? "").replace(/^-/, "")) ?? "0";
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, locale === "fa" ? "٬" : ",");
  const signed = negative && digits !== "0" ? `-${grouped}` : grouped;
  if (locale !== "fa") return signed;
  return signed.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
}

export const BANK_BALANCE_MASK = "••••••";
