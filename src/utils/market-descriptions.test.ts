import { describe, expect, it } from "vitest";
import { MARKET_CATALOG } from "@/server/market-seed-catalog";
import { marketDescription } from "@/utils/market-descriptions";

describe("market descriptions", () => {
  it("gives every catalog item a 3 to 5 line description in both languages", () => {
    for (const item of MARKET_CATALOG) {
      for (const locale of ["fa", "en"] as const) {
        const lines = marketDescription(item.id, locale)
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
        expect(lines.length, `${item.id} ${locale}`).toBeGreaterThanOrEqual(3);
        expect(lines.length, `${item.id} ${locale}`).toBeLessThanOrEqual(5);
        expect(marketDescription(item.id, locale).length).toBeGreaterThan(40);
      }
    }
  });

  it("keeps well-known items specific", () => {
    expect(marketDescription("btc", "fa")).toContain("بیت‌کوین");
    expect(marketDescription("gold", "en")).toContain("gold");
    expect(marketDescription("ir_iro1fold0001", "fa")).toContain("فولاد مبارکه");
    expect(marketDescription("gf_ayar", "fa")).toContain("صندوق عیار");
    expect(marketDescription("sf_noghrabi", "fa")).toContain("نقره");
    expect(marketDescription("fi_pasargad", "fa")).toContain("درآمد ثابت");
  });
});
