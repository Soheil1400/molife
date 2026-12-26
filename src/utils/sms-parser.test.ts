import { describe, expect, it } from "vitest";
import { latestBalanceByBank, parseSingleSms, parseSmsBatch } from "@/utils/sms-parser";

const today = { year: 1405, month: 10, day: 6 };

describe("sms-parser", () => {
  it("parses BluBank withdrawal SMS and converts Rial to Toman", () => {
    const sms = `بلو
برداشت پول
سهیل عزیز، 7,500,000ریال از حساب شما پرید.
موجودی: 113,787,052 ریال
۱۲:۴۶
۱۴۰۵.۱۰.۰۳`;

    const parsed = parseSingleSms(sms, today);
    expect(parsed).not.toBeNull();
    expect(parsed?.bank).toBe("blubank");
    expect(parsed?.type).toBe("expense");
    expect(parsed?.amount).toBe(750_000);
    expect(parsed?.balance).toBe(11_378_705);
    expect(parsed?.jalaliYear).toBe(1405);
    expect(parsed?.jalaliMonth).toBe(10);
    expect(parsed?.jalaliDay).toBe(3);
    expect(parsed?.time).toBe("12:46");
  });

  it("parses Resalat compact signed SMS without deposit/withdraw words", () => {
    const sms = `10.9209311.1
-385,240,000
10/04_12:52
مانده: 169`;

    const parsed = parseSingleSms(sms, today);
    expect(parsed).not.toBeNull();
    expect(parsed?.bank).toBe("resalat");
    expect(parsed?.type).toBe("expense");
    expect(parsed?.amount).toBe(38_524_000);
    expect(parsed?.accountHint).toBe("10.9209311.1");
    expect(parsed?.jalaliYear).toBe(1405);
    expect(parsed?.jalaliMonth).toBe(10);
    expect(parsed?.jalaliDay).toBe(4);
    expect(parsed?.time).toBe("12:52");
    expect(parsed?.balance).toBe(17);
  });

  it("parses multiple SMS messages together and ignores OTP SMS", () => {
    const batch = `بلو
برداشت پول
سهیل عزیز، 7,500,000ریال از حساب شما پرید.
موجودی: 113,787,052 ریال
۱۲:۴۶
۱۴۰۵.۱۰.۰۳

رمز پویا: 482910
به هیچ عنوان در اختیار دیگران قرار ندهید

10.9209311.1
-385,240,000
10/04_12:52
مانده: 169`;

    const items = parseSmsBatch(batch, today);
    expect(items).toHaveLength(2);
    expect(items.map((i) => i.bank)).toEqual(["blubank", "resalat"]);

    const balances = latestBalanceByBank(items);
    expect(balances).toEqual([
      { bank: "blubank", balance: 11_378_705 },
      { bank: "resalat", balance: 17 },
    ]);
  });
});
