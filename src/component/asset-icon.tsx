import { Banknote } from "lucide-react";
import { AppImage } from "@/component/app-image";

const LOGOS: Record<string, string> = {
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
  logo,
  size = 44,
}: {
  type: string;
  logo?: string;
  size?: number;
}) {
  const src = logo || LOGOS[type];
  if (src) {
    return (
      <AppImage
        src={src}
        size={size}
        className="rounded-full bg-white object-cover"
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
