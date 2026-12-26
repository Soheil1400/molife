import { describe, expect, it } from "vitest";
import { amountInWords, tomanAmountHint } from "@/utils/amount-words";
import {
  formatBankBalance,
  parseBankAccountInput,
  parseLastFourDigits,
  sumBankBalances,
} from "@/utils/bank-accounts";

describe("bank accounts", () => {
  it("parses a valid account and rejects incomplete card digits", () => {
    expect(parseBankAccountInput({
      bankSlug: "mellat",
      name: "کارت حقوق",
      balance: "۱۲۵۰۰۰۰",
      lastFourDigits: "۴۵۶۷",
    })).toEqual({
      bankSlug: "mellat",
      name: "کارت حقوق",
      balance: "1250000",
      lastFourDigits: "4567",
      isDefault: false,
    });
    expect(parseLastFourDigits("12")).toBeUndefined();
    expect(parseBankAccountInput({ bankSlug: "unknown", name: "x", balance: "1" })).toBeNull();
  });

  it("sums balances and formats grouped toman amounts", () => {
    expect(sumBankBalances([{ balance: "1000" }, { balance: "2500" }])).toBe("3500");
    expect(formatBankBalance("1250000", "fa")).toBe("۱٬۲۵۰٬۰۰۰");
    expect(formatBankBalance("-1150000", "fa")).toBe("-۱٬۱۵۰٬۰۰۰");
    expect(amountInWords("1250000", "fa")).toBe("یک میلیون و دویست و پنجاه هزار");
    expect(tomanAmountHint("1000", "fa")).toContain("ریال");
  });
});
