import {
  CreditCard, Receipt, PiggyBank, Percent, Building2, Key, Refrigerator, WashingMachine, Bath, PawPrint, Dog, Cat, Baby, Stethoscope, Pill, Brain, Dumbbell, Bike, Fuel, Train, MapPin, Hotel, Luggage, Ticket, Music, Gamepad2, Camera, BookOpen, Laptop, Monitor, Wifi, Headphones, Globe, Wrench, Hammer, Paintbrush, Droplets, Flame, Lightbulb, Plug, Truck, Package, Pizza, Sandwich, Cake, Apple, UtensilsCrossed, Trees, Flower2, Sun, Umbrella, Watch, Gem, Scissors,
  BadgeDollarSign, Banknote, Briefcase, Bus, Car, CircleDollarSign, Clapperboard,
  Coffee, Gift, GraduationCap, HandCoins, HeartHandshake, HeartPulse, House, Landmark, Plane,
  ShieldCheck, Shirt, ShoppingBag, ShoppingBasket, ShoppingCart, Smartphone, Sparkles, Utensils, Wallet, Zap,
} from "lucide-react";
import { useTxCategories } from "@/component/transaction/tx-category-provider";
import type { GlobalTransactionCategoryIcon } from "@/model/transaction-category";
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
  cart: ShoppingCart,
  shoppingBag: ShoppingBag,
  sparkles: Sparkles,
  charity: HeartHandshake,
  salary: BadgeDollarSign,
  banknote: Banknote,
  creditCard: CreditCard,
  receipt: Receipt,
  piggyBank: PiggyBank,
  percent: Percent,
  building: Building2,
  key: Key,
  fridge: Refrigerator,
  laundry: WashingMachine,
  bath: Bath,
  pet: PawPrint,
  dog: Dog,
  cat: Cat,
  baby: Baby,
  doctor: Stethoscope,
  pill: Pill,
  brain: Brain,
  gym: Dumbbell,
  bike: Bike,
  fuel: Fuel,
  train: Train,
  mapPin: MapPin,
  hotel: Hotel,
  luggage: Luggage,
  ticket: Ticket,
  music: Music,
  game: Gamepad2,
  camera: Camera,
  book: BookOpen,
  laptop: Laptop,
  monitor: Monitor,
  wifi: Wifi,
  headphones: Headphones,
  globe: Globe,
  wrench: Wrench,
  hammer: Hammer,
  paint: Paintbrush,
  water: Droplets,
  gas: Flame,
  electricity: Lightbulb,
  plug: Plug,
  delivery: Truck,
  package: Package,
  pizza: Pizza,
  sandwich: Sandwich,
  cake: Cake,
  apple: Apple,
  restaurant: UtensilsCrossed,
  trees: Trees,
  flower: Flower2,
  sun: Sun,
  umbrella: Umbrella,
  watch: Watch,
  gem: Gem,
  scissors: Scissors,
} satisfies Record<GlobalTransactionCategoryIcon, typeof Wallet>;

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
  iconOverride,
  colorOverride,
}: {
  category: string;
  size?: number;
  className?: string;
  colored?: boolean;
  iconOverride?: string;
  colorOverride?: string;
}) {
  const custom = useTxCategories().get(category);
  const Icon = CUSTOM_TX_ICONS[(iconOverride ?? custom?.icon ?? "") as GlobalTransactionCategoryIcon] ?? ICONS[category as keyof typeof ICONS] ?? Wallet;
  const color = colorOverride ?? custom?.color ?? categoryColor(category);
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
