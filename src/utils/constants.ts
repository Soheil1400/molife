export const EXPENSE_CATEGORIES = [
  "daily",
  "supermarket",
  "bills",
  "cafe",
  "university",
  "transport",
  "fun",
  "goods",
  "clothing",
  "housing",
  "healthcare",
  "beautyHealth",
  "charity",
  "subscriptions",
  "travel",
  "insurance",
  "giftExpense",
  "loan",
  "installment",
] as const;

export const INCOME_CATEGORIES = [
  "salary",
  "freelance",
  "gift",
  "investment",
  "businessIncome",
  "rentalIncome",
  "pensionIncome",
  "refundIncome",
  "other",
] as const;

export const ASSET_TYPES = [
  "cash",
  "usdt",
  "gold18",
  "gold_global",
  "btc",
  "eth",
  "nvda",
  "ant",
  "googl",
] as const;

export const ASSET_CATEGORIES = [
  { id: "cash", types: ["cash"] },
  { id: "tether", types: ["usdt"] },
  { id: "gold", types: ["gold18", "gold_global"] },
  { id: "crypto", types: ["btc", "eth"] },
  { id: "stocks", types: ["nvda", "ant", "googl"] },
] as const;

export const INSTALLMENT_PROVIDERS = ["snapp", "torob", "digipay", "tara"] as const;

export const INSTALLMENT_PLAN_TYPES = [
  "single",
  "two",
  "three",
  "four",
  "four_store",
  "four_online",
] as const;

export const PROVIDER_PLANS: Record<
  (typeof INSTALLMENT_PROVIDERS)[number],
  readonly (typeof INSTALLMENT_PLAN_TYPES)[number][]
> = {
  snapp: ["single", "four_store", "four_online"],
  torob: ["four"],
  digipay: ["single", "four_store", "four_online"],
  tara: ["two", "three"],
};

export type {
  AssetCategoryId,
  AssetType,
  ExpenseCategory,
  IncomeCategory,
  InstallmentPlanType,
  InstallmentProvider,
  Locale,
  Theme,
  TxType,
} from "@/model/constants";
