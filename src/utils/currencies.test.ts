import { describe, expect, it } from "vitest";
import { CURRENCY_CATALOG, currencyQuoteDivisor, currencyCode } from "@/utils/currencies";
import { historyPricesToToman } from "@/utils/market-history";
import { isHoldableMarketItem } from "@/utils/assets";
describe("currency market", () => {
  it("uses toman per currency unit and handles the TGJU 100-yen quote", () => {
    expect(CURRENCY_CATALOG).toHaveLength(12);
    expect(CURRENCY_CATALOG.every(isHoldableMarketItem)).toBe(true);
    expect(currencyQuoteDivisor("fx_jpy")).toBe(1000);
    expect(currencyQuoteDivisor("fx_usd")).toBe(10);
    expect(currencyCode("fx_jpy")).toBe("JPY");
    expect(historyPricesToToman("fx_jpy", [{t:1,p:1000000}])[0].p).toBe(1000);
  });
});
