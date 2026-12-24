import type { AssetGroup } from "@/model/asset";
import type { MarketCatalogItem } from "@/model/market";
import { catalogItemForAsset } from "@/utils/assets";

export type AllocationMode = "symbol" | "category";
export function allocationCategory(type: string, catalog: Record<string, MarketCatalogItem | undefined>) {
  if (type === "cash") return "cash";
  // Local Tether and USD-denominated Tether both belong to crypto.
  if (type === "usdt") return "crypto";
  return catalogItemForAsset(type, catalog)?.category ?? "other";
}

export function assetAllocation(groups: readonly AssetGroup[], catalog: Record<string, MarketCatalogItem | undefined>, mode: AllocationMode) {
  const values = new Map<string, number>();
  for (const group of groups) {
    if (!Number.isFinite(group.liveValue) || group.liveValue <= 0) continue;
    const key = mode === "category" ? allocationCategory(group.type, catalog) : group.type;
    values.set(key, (values.get(key) ?? 0) + group.liveValue);
  }
  const total = [...values.values()].reduce((sum, value) => sum + value, 0);
  return [...values].map(([key, value]) => ({ key, value, percent: value / total * 100 })).sort((a,b) => b.value-a.value || a.key.localeCompare(b.key));
}
