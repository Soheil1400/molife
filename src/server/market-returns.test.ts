import { describe, expect, it } from "vitest";
import { historyPricesToToman, historyUsesRial } from "@/utils/market-history";

describe("market history units", () => {
  it("treats Iranian coin, stock, fund, and tether histories as rial", () => {
    expect(historyUsesRial("emami")).toBe(true);
    expect(historyUsesRial("gold18")).toBe(true);
    expect(historyUsesRial("usdt")).toBe(true);
    expect(historyUsesRial("ir_iro1msmi0001")).toBe(true);
    expect(historyUsesRial("lv_ahrm")).toBe(true);
    expect(historyUsesRial("gf_ayar")).toBe(true);
    expect(historyUsesRial("sf_noghrabi")).toBe(true);
    expect(historyUsesRial("fi_pasargad")).toBe(true);
    expect(historyUsesRial("gold")).toBe(false);
    expect(historyUsesRial("btc")).toBe(false);
  });

  it("converts rial history prices to toman", () => {
    expect(historyPricesToToman("emami", [{ t: 1, p: 2_525_750_000 }])).toEqual([
      { t: 1, p: 252_575_000 },
    ]);
    expect(historyPricesToToman("gold", [{ t: 1, p: 3656.71 }])).toEqual([
      { t: 1, p: 3656.71 },
    ]);
  });
});
