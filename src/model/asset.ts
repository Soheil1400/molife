import type { AssetRecord } from "@/model/query";

export type BuyCurrency = "toman" | "usd";

export type AssetGroup = {
  type: string;
  lots: AssetRecord[];
  quantity: number;
  liveValue: number;
  pnl: number | null;
};
