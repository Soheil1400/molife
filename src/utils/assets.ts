import { formatGrouped, formatQuantity } from "@/utils/format";
import { marketLabel } from "@/utils/market-catalog";
import type { AssetCategoryId, Locale } from "@/model/constants";
import type { AssetGroup } from "@/model/asset";
import type { Dictionary } from "@/model/i18n";
import type { MarketCatalogItem } from "@/model/market";
import type { AssetRecord } from "@/model/query";

const COIN_IDS = new Set(["quarter", "half", "emami", "bahar"]);
const OUNCE_IDS = new Set(["gold", "gold_global", "silver"]);

export function quoteIdForAsset(type: string) {
  return type === "gold_global" ? "gold" : type;
}

export function quoteIdsForAssets(types: string[]) {
  const ids = new Set<string>(["usdt"]);
  for (const type of types) {
    if (type === "cash" || type === "other") continue;
    ids.add(quoteIdForAsset(type));
    if (type === "gold18") ids.add("wallgold");
  }
  return [...ids];
}

export function isHoldableMarketItem(item: Pick<MarketCatalogItem, "unit">) {
  return item.unit === "toman" || item.unit === "usd";
}

export function isAllowedAssetType(
  type: string,
  catalog: Record<string, MarketCatalogItem | undefined>,
) {
  if (type === "cash" || type === "gold_global") return true;
  const item = catalog[type];
  return Boolean(item && isHoldableMarketItem(item));
}

export function catalogItemForAsset(
  type: string,
  catalog: Record<string, MarketCatalogItem | undefined>,
) {
  return catalog[quoteIdForAsset(type)];
}

export function assetLabel(
  type: string,
  catalog: Record<string, MarketCatalogItem | undefined>,
  locale: Locale,
  dict: Dictionary,
) {
  if (type === "cash") return dict.cash;
  if (type === "gold_global") return dict.gold_global;
  const item = catalog[type];
  if (item) return marketLabel(item, locale);
  const legacy = dict[type as keyof Dictionary];
  return typeof legacy === "string" ? legacy : type;
}

export function assetLogo(
  type: string,
  catalog: Record<string, MarketCatalogItem | undefined>,
) {
  if (type === "cash") return "";
  return catalogItemForAsset(type, catalog)?.logo ?? "";
}

export function assetUnit(
  type: string,
  dict: Dictionary,
  item?: Pick<MarketCatalogItem, "id" | "category"> | null,
) {
  if (type === "cash") return dict.toman;
  if (type === "usdt") return dict.usdt;
  if (type === "btc") return dict.btc;
  if (type === "eth") return dict.eth;
  if (type === "gold18" || type === "gold24" || item?.category === "onlineGold") {
    return dict.gram;
  }
  if (type === "mesghal") return dict.mesghalUnit;
  if (OUNCE_IDS.has(type)) return dict.ounce;
  if (COIN_IDS.has(type)) return dict.coin;
  if (item?.category === "crypto" || item?.category === "commodities") return dict.unit;
  return dict.share;
}

export function formatAssetQuantity(
  type: string,
  quantity: number,
  locale: Locale,
  dict: Dictionary,
  item?: Pick<MarketCatalogItem, "id" | "category"> | null,
) {
  const amount =
    type === "cash"
      ? formatGrouped(Math.round(quantity), locale)
      : formatQuantity(quantity, locale);
  return `${amount} ${assetUnit(type, dict, item)}`;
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
  const map = new Map<string, AssetRecord[]>();
  for (const asset of assets) {
    const list = map.get(asset.type) ?? [];
    list.push(asset);
    map.set(asset.type, list);
  }
  const types = [...map.keys()];
  types.sort((left, right) => {
    if (left === "cash") return -1;
    if (right === "cash") return 1;
    return 0;
  });
  return types.map((type) => {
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
