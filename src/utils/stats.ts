export function statsYears(
  todayYear: number | undefined,
  statsYearsList: number[] | undefined,
  selectedYear: number | null,
) {
  return Array.from(
    new Set(
      [
        todayYear,
        todayYear ? todayYear - 1 : null,
        todayYear ? todayYear - 2 : null,
        ...(statsYearsList ?? []),
        selectedYear,
      ].filter(Boolean) as number[],
    ),
  ).sort((a, b) => b - a);
}

export function spentRatio(income: number, expense: number) {
  if (income > 0) return Math.min(expense / income, 1);
  return expense > 0 ? 1 : 0;
}

export function categoryTransactions<T extends { category: string; type: string }>(
  transactions: T[],
  category: string,
  type: "income" | "expense",
) {
  return transactions.filter((tx) => tx.type !== "transfer" && tx.category === category && tx.type === type);
}
