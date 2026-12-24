import { describe, expect, it } from "vitest";
import {
  formatGrouped,
  formatGroupedDecimalInput,
  formatInputAmount,
  formatInputDecimal,
  formatMarketPrice,
  formatPercent,
  formatPlainNumber,
  formatQuantity,
  formatToman,
  parseAmount,
  parseDecimal,
  toLatinDigits,
  toLocaleDigits,
} from "@/utils/format";

describe("format", () => {
  it("converts Persian and Arabic digits to Latin", () => {
    expect(toLatinDigits("۱۲۳")).toBe("123");
    expect(toLatinDigits("٤٥")).toBe("45");
  });

  it("parses grouped amounts and decimals", () => {
    expect(parseAmount("۱٬۲۵۰٬۰۰۰")).toBe(1250000);
    expect(parseAmount("")).toBe(0);
    expect(parseDecimal("۱۲٫۵")).toBe(12.5);
    expect(parseDecimal("3.25")).toBe(3.25);
  });

  it("formats toman, grouped numbers, and percents", () => {
    expect(formatToman(1250000, "en")).toBe("1,250,000 Toman");
    expect(formatToman(1250000, "fa")).toContain("تومان");
    expect(formatGrouped(1500, "en")).toBe("1,500");
    expect(formatPlainNumber(12, "en")).toBe("12");
    expect(formatPercent(1.5, "en")).toBe("+1.50%");
    expect(formatPercent(-2, "en")).toBe("-2.00%");
    expect(formatQuantity(0.035, "en")).toBe("0.035");
  });

  it("formats input fields for fa and en", () => {
    expect(formatInputAmount("1500", "en")).toBe("1,500");
    expect(formatInputAmount("", "fa")).toBe("");
    expect(formatInputDecimal("12.5.1", "en")).toBe("12.51");
    expect(toLocaleDigits("12", "fa")).toBe("۱۲");
  });

  it("groups price-alert input without losing decimal precision", () => {
    expect(formatGroupedDecimalInput("1234567.050", "en")).toBe("1,234,567.050");
    expect(formatGroupedDecimalInput("۱٬۲۳۴٬۵۶۷٫۰۵۰", "fa")).toBe("۱٬۲۳۴٬۵۶۷٫۰۵۰");
    expect(formatGroupedDecimalInput("1234.", "en")).toBe("1,234.");
    expect(formatGroupedDecimalInput("", "fa")).toBe("");
  });

  it("formats market prices by unit", () => {
    expect(formatMarketPrice(12.5, "percent", "en")).toBe("12.500%");
    expect(formatMarketPrice(7349.16, "point", "en")).toBe("7,349.16");
    expect(formatMarketPrice(141.44, "usd", "en")).toBe("$141.44");
    expect(formatMarketPrice(293800, "toman", "en")).toBe("293,800 Toman");
  });
});
