import { ASSET_TYPES } from "@/utils/constants";
import { formatGrouped, formatQuantity } from "@/utils/format";
import type { AssetCategoryId, AssetType, Locale } from "@/model/constants";
import type { AssetGroup } from "@/model/asset";
import type { Dictionary } from "@/model/i18n";
import type { AssetRecord } from "@/model/query";

export function assetUnit(type: AssetType, dict: Dictionary) {
  if (type === "cash") return dict.toman;
  if (type === "usdt") return dict.usdt;
  if (type === "gold18") return dict.gram;
  if (type === "gold_global") return dict.ounce;
  if (type === "btc") return dict.btc;
  if (type === "eth") return dict.eth;
  return dict.share;
}

export function formatAssetQuantity(
  type: AssetType,
  quantity: number,
  locale: Locale,
  dict: Dictionary,
) {
  const amount =
    type === "cash"
      ? formatGrouped(Math.round(quantity), locale)
      : formatQuantity(quantity, locale);
  return `${amount} ${assetUnit(type, dict)}`;
}

export function categoryLabel(id: AssetCategoryId, dict: Dictionary) {
  if (id === "cash") return dict.cashCategory;
  if (id === "tether") return dict.tetherCategory;
  if (id === "gold") return dict.goldCategory;
  if (id === "crypto") return dict.cryptoCategory;
  return dict.stocksCategory;
}

export function pnlClass(pnl: number) {
  if (pnl > 0) return "text-income";
  if (pnl < 0) return "text-danger";
  return "muted";
}

export function groupAssets(assets: AssetRecord[]): AssetGroup[] {
  const map = new Map<AssetType, AssetRecord[]>();
  for (const asset of assets) {
    const list = map.get(asset.type) ?? [];
    list.push(asset);
    map.set(asset.type, list);
  }
  return ASSET_TYPES.filter((type) => map.has(type)).map((type) => {
    const lots = map.get(type) ?? [];
    const priced = lots.filter((lot) => lot.pnl != null);
    return {
      type,
      lots,
      quantity: lots.reduce((sum, lot) => sum + lot.quantity, 0),
      liveValue: lots.reduce((sum, lot) => sum + lot.liveValue, 0),
      pnl: priced.length ? priced.reduce((sum, lot) => sum + (lot.pnl ?? 0), 0) : null,
    };
  });
}

export function sumLiveValue(assets: AssetRecord[]) {
  return assets.reduce((sum, asset) => sum + asset.liveValue, 0);
}
