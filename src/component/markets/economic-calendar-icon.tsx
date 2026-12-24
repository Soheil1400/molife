"use client";

import {
  Briefcase,
  ChartNoAxesCombined,
  Factory,
  Landmark,
  Mic,
  Package,
  Percent,
  ShoppingCart,
  Smile,
  Store,
  UserMinus,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, { icon: LucideIcon; color: string }> = {
  "Inflation Rate YoY": { icon: Percent, color: "#e05262" },
  "Inflation Rate MoM": { icon: Percent, color: "#e05262" },
  "Core Inflation Rate YoY": { icon: Percent, color: "#f97316" },
  "Core Inflation Rate MoM": { icon: Percent, color: "#f97316" },
  "Non Farm Payrolls": { icon: Briefcase, color: "#2563eb" },
  "Unemployment Rate": { icon: UserMinus, color: "#7c3aed" },
  "Interest Rate": { icon: Landmark, color: "#0f766e" },
  "GDP Growth Rate QoQ Adv": { icon: ChartNoAxesCombined, color: "#16a34a" },
  "GDP Growth Rate QoQ Prel": { icon: ChartNoAxesCombined, color: "#16a34a" },
  "GDP Growth Rate QoQ Final": { icon: ChartNoAxesCombined, color: "#16a34a" },
  "PPI MoM": { icon: Factory, color: "#ca8a04" },
  "Core PPI MoM": { icon: Factory, color: "#a16207" },
  "Retail Sales MoM": { icon: ShoppingCart, color: "#db2777" },
  "ISM Manufacturing PMI": { icon: Factory, color: "#2563eb" },
  "ISM Services PMI": { icon: Store, color: "#0891b2" },
  "Core PCE Price Index MoM": { icon: Percent, color: "#ea580c" },
  "Core PCE Price Index YoY": { icon: Percent, color: "#ea580c" },
  "PCE Price Index YoY": { icon: Percent, color: "#c2410c" },
  "ADP Employment Change": { icon: Users, color: "#4f46e5" },
  "Initial Jobless Claims": { icon: UserMinus, color: "#dc2626" },
  "JOLTs Job Openings": { icon: Briefcase, color: "#0284c7" },
  "Michigan Consumer Sentiment Prel": { icon: Smile, color: "#65a30d" },
  "Michigan Consumer Sentiment Final": { icon: Smile, color: "#4d7c0f" },
  "FOMC Minutes": { icon: Landmark, color: "#0f766e" },
  "Fed Chair Powell Speaks": { icon: Mic, color: "#0f766e" },
  "Average Hourly Earnings MoM": { icon: Wallet, color: "#059669" },
  "Average Hourly Earnings YoY": { icon: Wallet, color: "#047857" },
  "Durable Goods Orders MoM": { icon: Package, color: "#7c3aed" },
};

export function EconomicCalendarIcon({ title }: { title: string }) {
  const item = ICONS[title] ?? { icon: ChartNoAxesCombined, color: "#64748b" };
  const Icon = item.icon;
  return (
    <span
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
      style={{ color: item.color, background: `${item.color}22` }}
      aria-hidden="true"
    >
      <Icon size={16} />
    </span>
  );
}
