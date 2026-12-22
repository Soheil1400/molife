export const EXPENSE_CATEGORIES = [
  "daily",
  "bills",
  "cafe",
  "installment",
  "university",
  "transport",
  "fun",
  "goods",
  "clothing",
] as const;

export const INCOME_CATEGORIES = [
  "salary",
  "freelance",
  "gift",
  "investment",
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

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export type IncomeCategory = (typeof INCOME_CATEGORIES)[number];
export type AssetType = (typeof ASSET_TYPES)[number];
export type AssetCategoryId = (typeof ASSET_CATEGORIES)[number]["id"];
export type TxType = "income" | "expense";
export type Locale = "fa" | "en";
export type Theme = "light" | "dark";
export type InstallmentProvider = (typeof INSTALLMENT_PROVIDERS)[number];
export type InstallmentPlanType = (typeof INSTALLMENT_PLAN_TYPES)[number];
