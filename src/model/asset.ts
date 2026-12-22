import type { AssetType } from "@/model/constants";
import type { AssetRecord } from "@/model/query";

export type BuyCurrency = "toman" | "usd";

export type AssetGroup = {
  type: AssetType;
  lots: AssetRecord[];
  quantity: number;
  liveValue: number;
  pnl: number | null;
};
