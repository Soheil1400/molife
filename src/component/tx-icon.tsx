import {
  Bus,
  Clapperboard,
  Coffee,
  GraduationCap,
  Landmark,
  Shirt,
  ShoppingBag,
  HandCoins,
  ShoppingBasket,
  Wallet,
  Gift,
  Briefcase,
  BadgeDollarSign,
  CircleDollarSign,
} from "lucide-react";
import { categoryColor } from "@/utils/category-colors";

const ICONS = {
  daily: ShoppingBasket,
  bills: Landmark,
  cafe: Coffee,
  installment: Wallet,
  university: GraduationCap,
  transport: Bus,
  fun: Clapperboard,
  goods: ShoppingBag,
  clothing: Shirt,
  loan: HandCoins,
  salary: BadgeDollarSign,
  freelance: Briefcase,
  gift: Gift,
  investment: CircleDollarSign,
  other: Wallet,
};

export function TxIcon({
  category,
  size = 52,
  className = "bg-bg",
  colored = false,
}: {
  category: string;
  size?: number;
  className?: string;
  colored?: boolean;
}) {
  const Icon = ICONS[category as keyof typeof ICONS] ?? Wallet;
  const color = categoryColor(category);
  return (
    <div
      className={`flex items-center justify-center rounded-lg ${colored ? "" : className}`}
      style={{
        width: size,
        height: size,
        ...(colored
          ? { backgroundColor: `${color}22`, color }
          : undefined),
      }}
    >
      <Icon size={Math.round(size * 0.52)} />
    </div>
  );
}
