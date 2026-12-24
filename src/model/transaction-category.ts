export type TransactionType = "expense" | "income";

export const TRANSACTION_CATEGORY_COLORS = [
  ["#f87171", "قرمز", "Red"],
  ["#fb923c", "نارنجی", "Orange"],
  ["#facc15", "زرد", "Yellow"],
  ["#84cc16", "سبز لیمویی", "Lime"],
  ["#34d399", "سبز زمردی", "Emerald"],
  ["#2dd4bf", "فیروزه‌ای", "Teal"],
  ["#38bdf8", "آبی آسمانی", "Sky blue"],
  ["#818cf8", "نیلی", "Indigo"],
  ["#c084fc", "بنفش", "Violet"],
  ["#f472b6", "صورتی", "Pink"],
] as const;

export const TRANSACTION_CATEGORY_ICONS = [
  ["wallet", "کیف پول", "Wallet"],
  ["basket", "سبد خرید", "Shopping basket"],
  ["house", "خانه", "Home"],
  ["heart", "سلامت", "Health"],
  ["coffee", "کافه", "Coffee"],
  ["bus", "حمل‌ونقل", "Transport"],
  ["car", "خودرو", "Car"],
  ["plane", "سفر", "Travel"],
  ["graduation", "آموزش", "Education"],
  ["briefcase", "کار", "Work"],
  ["gift", "هدیه", "Gift"],
  ["landmark", "بانک", "Bank"],
  ["coins", "سرمایه", "Investment"],
  ["shirt", "پوشاک", "Clothing"],
  ["film", "سرگرمی", "Entertainment"],
  ["phone", "اشتراک و موبایل", "Subscriptions"],
  ["shield", "بیمه", "Insurance"],
  ["utility", "قبض", "Utilities"],
  ["food", "غذا", "Food"],
  ["hands", "قرض و کمک", "Loans and contributions"],
] as const;

export type TransactionCategoryIcon = (typeof TRANSACTION_CATEGORY_ICONS)[number][0];

export type CustomTransactionCategory = {
  id: string;
  type: TransactionType;
  name: string;
  color: string;
  icon: string;
};
