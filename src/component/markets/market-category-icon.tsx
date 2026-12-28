"use client";

import {
  Bitcoin,
  Banknote,
  ChartLine,
  Coins,
  Fuel,
  Globe,
  Landmark,
  Percent,
  TrendingUp,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { MarketCategoryId } from "@/model/market";

const CATEGORY_ICONS: Record<MarketCategoryId, { icon: LucideIcon; color: string }> = {
  currency: { icon: Banknote, color: "#0f766e" },
  crypto: { icon: Bitcoin, color: "#d97706" },
  stocks: { icon: ChartLine, color: "#2563eb" },
  commodities: { icon: Fuel, color: "#0f766e" },
  goldFunds: { icon: Landmark, color: "#ca8a04" },
  onlineGold: { icon: Globe, color: "#ea580c" },
  onlineSilver: { icon: Globe, color: "#64748b" },
  domestic: { icon: Coins, color: "#a16207" },
  iranStocks: { icon: TrendingUp, color: "#16a34a" },
  iranLeveraged: { icon: Zap, color: "#7c3aed" },
  iranSilver: { icon: Coins, color: "#64748b" },
  iranFixedIncome: { icon: Percent, color: "#0f766e" },
};

export function MarketCategoryIcon({
  category,
  size = 36,
}: {
  category: MarketCategoryId | string;
  size?: number;
}) {
  const item = CATEGORY_ICONS[category as MarketCategoryId] ?? {
    icon: ChartLine,
    color: "#64748b",
  };
  const Icon = item.icon;
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-xl"
      style={{
        width: size,
        height: size,
        color: item.color,
        background: `${item.color}22`,
      }}
    >
      <Icon size={Math.round(size * 0.5)} />
    </span>
  );
}
