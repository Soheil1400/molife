import { Banknote } from "lucide-react";
import type { AssetType } from "@/model/constants";

const LOGOS: Partial<Record<AssetType, string>> = {
  usdt: "/brands/tether.svg",
  gold18: "/brands/gold.svg",
  gold_global: "/brands/gold.svg",
  btc: "/brands/bitcoin.svg",
  eth: "/brands/ethereum.svg",
  nvda: "/brands/nvidia.svg",
  ant: "/brands/anthropic.svg",
  googl: "/brands/google.svg",
};

export function AssetIcon({
  type,
  size = 44,
}: {
  type: AssetType | string;
  size?: number;
}) {
  const logo = LOGOS[type as AssetType];
  if (logo) {
    return (
      <img
        src={logo}
        alt=""
        className="rounded-full bg-white object-cover"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      className="flex items-center justify-center rounded-full bg-bg"
      style={{ width: size, height: size }}
    >
      <Banknote size={Math.round(size * 0.42)} />
    </div>
  );
}

