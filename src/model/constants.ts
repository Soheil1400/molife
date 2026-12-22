export type ExpenseCategory =
  | "daily"
  | "bills"
  | "cafe"
  | "installment"
  | "university"
  | "transport"
  | "fun"
  | "goods"
  | "clothing"
  | "loan";

export type IncomeCategory =
  | "salary"
  | "freelance"
  | "gift"
  | "investment"
  | "other";

export type AssetType =
  | "cash"
  | "usdt"
  | "gold18"
  | "gold_global"
  | "btc"
  | "eth"
  | "nvda"
  | "ant"
  | "googl";

export type AssetCategoryId = "cash" | "tether" | "gold" | "crypto" | "stocks";

export type TxType = "income" | "expense";

export type Locale = "fa" | "en";

export type Theme = "light" | "dark";

export type InstallmentProvider = "snapp" | "torob" | "digipay" | "tara";

export type InstallmentPlanType =
  | "single"
  | "two"
  | "three"
  | "four"
  | "four_store"
  | "four_online";
