import type { Dictionary } from "@/model/i18n";
import type { CustomTransactionCategory } from "@/model/transaction-category";

export function transactionCategoryLabel(
  id: string, dict: Dictionary, custom?: CustomTransactionCategory,
) {
  return custom?.name ?? dict[id as keyof Dictionary] ?? id;
}
