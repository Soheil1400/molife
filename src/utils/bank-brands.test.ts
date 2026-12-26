import { describe, expect, it } from "vitest";
import { BANKS, bankBrand, bankTextColor, isBankSlug } from "@/utils/bank-brands";

describe("bank brands", () => {
  it("keeps a logo path and readable text color for every bank", () => {
    expect(BANKS.length).toBeGreaterThan(20);
    for (const bank of BANKS) {
      expect(isBankSlug(bank.slug)).toBe(true);
      expect(bank.cardGradient).toContain("linear-gradient");
      expect(["light", "dark"]).toContain(bank.textColor);
    }
    expect(bankBrand("mellat").logo).toBe("/brands/banks/mellat.png");
    expect(bankBrand("cash").logo).toBeNull();
  });

  it("uses dark text on light gold cards and light text on dark brand cards", () => {
    expect(bankTextColor("#f9a825", "#f57f17")).toBe("dark");
    expect(bankTextColor("#1d4ed8", "#3b82f6")).toBe("light");
  });
});
