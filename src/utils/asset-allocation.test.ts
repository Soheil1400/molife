import { describe, it, expect } from "vitest";
import { assetAllocation } from "@/utils/asset-allocation";
import { assetQuantityLabel } from "@/utils/assets";
import { t } from "@/utils/i18n";
import type { AssetGroup } from "@/model/asset";
import type { MarketCatalogItem } from "@/model/market";
const item = (id: string, category: MarketCatalogItem["category"]): MarketCatalogItem => ({ id, category, fa: id, en: id, unit: "usd", logo: "", descriptionFa: "", descriptionEn: "" });
const catalog = { btc: item("btc", "crypto"), eth: item("eth", "crypto"), gold: item("gold", "commodities"), wallgold: item("wallgold", "onlineGold"), aapl: item("aapl", "stocks") };
const group = (type: string, liveValue: number): AssetGroup => ({ type, liveValue, quantity: 1, pnl: null, lots: [] });
describe("asset allocation", () => {
  it("calculates symbol percentages and rolls crypto into its category", () => {
    const groups = [group("btc", 300), group("eth", 200), group("usdt", 100), group("cash", 400), group("unknown", 0)];
    expect(assetAllocation(groups, catalog, "symbol").map(item => item.percent)).toEqual([40, 30, 20, 10]);
    expect(assetAllocation(groups, catalog, "category")).toEqual([{ key: "crypto", value: 600, percent: 60 }, { key: "cash", value: 400, percent: 40 }]);
  });
  it("handles empty or unpriced holdings without invalid percentages", () => {
    expect(assetAllocation([group("btc", 0), group("cash", NaN)], catalog, "symbol")).toEqual([]);
  });
  it("uses the asset's actual unit as its form label", () => {
    const dict = t("fa");
    expect(assetQuantityLabel("gold18", "fa", dict)).toContain("گرم");
    expect(assetQuantityLabel("wallgold", "fa", dict, catalog.wallgold)).toContain("گرم");
    expect(assetQuantityLabel("gold_global", "fa", dict, catalog.gold)).toContain("اونس");
    expect(assetQuantityLabel("fx_eur", "fa", dict)).toContain("EUR");
    expect(assetQuantityLabel("aapl", "fa", dict, catalog.aapl)).toContain("سهم");
  });
});
