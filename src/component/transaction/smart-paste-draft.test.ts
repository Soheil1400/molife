import { describe, expect, it } from "vitest";
import type { BankAccountRecord } from "@/model/bank-account";
import { parseSingleSms } from "@/utils/sms-parser";
import { findMatchingAccountId } from "./smart-paste-draft";

const today = { year: 1405, month: 10, day: 6 };
const raw = "بلو\nبرداشت پول\n12,000ریال از حساب شما پرید.\n۱۴۰۵.۱۰.۰۳";
const account = (id: string, bankSlug: string, lastFourDigits: string | null, isDefault = false): BankAccountRecord =>
  ({ id, bankSlug, name: id, balance: "100", lastFourDigits, isDefault, sortOrder: 0 });
const accounts = [account("default", "melli", "1111", true), account("blue", "blu", "2222"), account("exact", "saman", "3333")];

describe("Smart Paste account matching", () => {
  const parsed = parseSingleSms(raw, today)!;
  it("prefers exact card digits to the SMS bank and matches the blue bank alias", () => {
    expect(parsed).not.toBeNull();
    expect(findMatchingAccountId({ ...parsed, cardLastFour: "3333" }, accounts)).toBe("exact");
    expect(findMatchingAccountId({ ...parsed, cardLastFour: null }, accounts)).toBe("blue");
  });
  it("uses the default or first account only when no bank/card matches", () => {
    const unknown = { ...parsed, bank: "unknown", cardLastFour: null };
    expect(findMatchingAccountId(unknown, accounts)).toBe("default");
    expect(findMatchingAccountId(unknown, accounts.slice(1))).toBe("blue");
    expect(findMatchingAccountId(unknown, [])).toBeNull();
  });
});
