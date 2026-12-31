import {
  BadgeDollarSign, Banknote, Briefcase, Bus, Car, CircleDollarSign, Clapperboard,
  Coffee, Gift, GraduationCap, HandCoins, HeartHandshake, HeartPulse, House, Landmark, Plane,
  ShieldCheck, Shirt, ShoppingBag, ShoppingBasket, ShoppingCart, Smartphone, Sparkles, Utensils, Wallet, Zap,
} from "lucide-react";
import { useTxCategories } from "@/component/transaction/tx-category-provider";
import type { TransactionCategoryIcon } from "@/model/transaction-category";
import { categoryColor } from "@/utils/category-colors";

export const CUSTOM_TX_ICONS = {
  wallet: Wallet,
  basket: ShoppingBasket,
  house: House,
  heart: HeartPulse,
  coffee: Coffee,
  bus: Bus,
  car: Car,
  plane: Plane,
  graduation: GraduationCap,
  briefcase: Briefcase,
  gift: Gift,
  landmark: Landmark,
  coins: CircleDollarSign,
  shirt: Shirt,
  film: Clapperboard,
  phone: Smartphone,
  shield: ShieldCheck,
  utility: Zap,
  food: Utensils,
  hands: HandCoins,
} satisfies Record<TransactionCategoryIcon, typeof Wallet>;

const ICONS = {
  daily: ShoppingBasket,
  supermarket: ShoppingCart,
  bills: Landmark,
  cafe: Coffee,
  installment: Wallet,
  university: GraduationCap,
  transport: Bus,
  fun: Clapperboard,
  goods: ShoppingBag,
  clothing: Shirt,
  housing: House,
  healthcare: HeartPulse,
  beautyHealth: Sparkles,
  charity: HeartHandshake,
  subscriptions: Smartphone,
  travel: Plane,
  insurance: ShieldCheck,
  giftExpense: Gift,
  loan: HandCoins,
  salary: BadgeDollarSign,
  freelance: Briefcase,
  gift: Gift,
  investment: CircleDollarSign,
  businessIncome: ShoppingBag,
  rentalIncome: House,
  pensionIncome: Banknote,
  refundIncome: HandCoins,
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
  const custom = useTxCategories().get(category);
  const Icon = (custom ? CUSTOM_TX_ICONS[custom.icon as TransactionCategoryIcon] : ICONS[category as keyof typeof ICONS]) ?? Wallet;
  const color = custom?.color ?? categoryColor(category);
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-lg ${colored ? "" : className}`}
      style={{
        width: size,
        height: size,
        ...(colored ? { backgroundColor: `${color}22`, color } : undefined),
      }}
    >
      <Icon aria-hidden="true" size={Math.round(size * 0.52)} />
    </div>
  );
}
