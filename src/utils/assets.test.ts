import { describe, expect, it } from "vitest";
import {
  assetLabel,
  assetUnit,
  categoryLabel,
  formatAssetQuantity,
  groupAssets,
  isAllowedAssetType,
  pnlClass,
  quoteIdForAsset,
  quoteIdsForAssets,
  sumLiveValue,
} from "@/utils/assets";
import type { MarketCatalogItem } from "@/model/market";
import { t } from "@/utils/i18n";
import type { AssetRecord } from "@/model/query";

const dict = t("fa");

function lot(partial: Partial<AssetRecord> & Pick<AssetRecord, "id" | "type">): AssetRecord {
  return {
    name: partial.type,
    quantity: 1,
    buyPrice: null,
    manualValue: null,
    liveValue: 0,
    costValue: null,
    pnl: null,
    buyCurrency: null,
    ...partial,
  };
}

describe("assets utils", () => {
  it("returns unit labels and category names", () => {
    expect(assetUnit("cash", dict)).toBe(dict.toman);
    expect(assetUnit("gold18", dict)).toBe(dict.gram);
    expect(assetUnit("nvda", dict)).toBe(dict.share);
    expect(categoryLabel("crypto", dict)).toBe(dict.cryptoCategory);
    expect(formatAssetQuantity("usdt", 350, "en", t("en"))).toBe("350 Tether");
  });

  it("maps pnl to color classes", () => {
    expect(pnlClass(10)).toBe("text-income");
    expect(pnlClass(-1)).toBe("text-danger");
    expect(pnlClass(0)).toBe("muted");
  });

  it("groups lots by type and sums values", () => {
    const assets = [
      lot({ id: "1", type: "usdt", quantity: 100, liveValue: 30, pnl: 5 }),
      lot({ id: "2", type: "usdt", quantity: 250, liveValue: 70, pnl: -2 }),
      lot({ id: "3", type: "cash", quantity: 8500000, liveValue: 8500000 }),
    ];
    const groups = groupAssets(assets);
    expect(groups.map((group) => group.type)).toEqual(["cash", "usdt"]);
    expect(groups[1]).toMatchObject({
      quantity: 350,
      liveValue: 100,
      pnl: 3,
    });
    expect(sumLiveValue(assets)).toBe(8500100);
  });

  it("keeps market catalog items when grouping", () => {
    const assets = [
      lot({ id: "1", type: "gf_ayar", quantity: 10, liveValue: 650000 }),
      lot({ id: "2", type: "cash", quantity: 1000, liveValue: 1000 }),
    ];
    expect(groupAssets(assets).map((group) => group.type)).toEqual(["cash", "gf_ayar"]);
  });

  it("labels and quotes catalog assets", () => {
    const ayar: MarketCatalogItem = {
      id: "gf_ayar",
      category: "goldFunds",
      fa: "عیار",
      en: "Ayar",
      unit: "toman",
      logo: "/brands/gold.svg",
      descriptionFa: "",
      descriptionEn: "",
    };
    const catalog = { gf_ayar: ayar };
    expect(assetLabel("gf_ayar", catalog, "fa", dict)).toBe("صندوق عیار");
    expect(assetUnit("gf_ayar", dict, ayar)).toBe(dict.share);
    expect(assetUnit("emami", dict)).toBe(dict.coin);
    expect(quoteIdForAsset("gold_global")).toBe("gold");
    expect(quoteIdsForAssets(["cash", "gold18", "gf_ayar"])).toEqual([
      "usdt",
      "gold18",
      "wallgold",
      "gf_ayar",
    ]);
    expect(isAllowedAssetType("gf_ayar", catalog)).toBe(true);
    expect(isAllowedAssetType("bond30", catalog)).toBe(false);
  });
});
