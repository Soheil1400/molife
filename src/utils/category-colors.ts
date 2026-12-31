export const CATEGORY_COLORS: Record<string, string> = {
  daily: "#3b82f6",
  supermarket: "#16a34a",
  bills: "#8b5cf6",
  cafe: "#f59e0b",
  installment: "#ef4444",
  university: "#06b6d4",
  transport: "#6366f1",
  fun: "#ec4899",
  goods: "#14b8a6",
  clothing: "#f97316",
  loan: "#0f766e",
  salary: "#22c55e",
  freelance: "#0ea5e9",
  gift: "#eab308",
  investment: "#84cc16",
  housing: "#a855f7",
  healthcare: "#e11d48",
  beautyHealth: "#db2777",
  charity: "#10b981",
  subscriptions: "#2563eb",
  travel: "#0891b2",
  insurance: "#4f46e5",
  giftExpense: "#f43f5e",
  businessIncome: "#059669",
  rentalIncome: "#7c3aed",
  pensionIncome: "#0284c7",
  refundIncome: "#d97706",
  other: "#94a3b8",
};

export function categoryColor(category: string) {
  return CATEGORY_COLORS[category] ?? "#94a3b8";
}
