export type ExpenseCategory =
  | "daily"
  | "supermarket"
  | "bills"
  | "cafe"
  | "university"
  | "transport"
  | "fun"
  | "goods"
  | "clothing"
  | "beautyHealth"
  | "charity"
  | "giftExpense"
  | "loan"
  | "installment";

export type IncomeCategory =
  | "salary"
  | "freelance"
  | "gift"
  | "investment"
  | "other";

export type AssetType = string;

export type AssetCategoryId = "cash" | "tether" | "gold" | "crypto" | "stocks";

export type TxType = "income" | "expense" | "transfer";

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
