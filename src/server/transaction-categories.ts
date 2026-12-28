import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/prisma";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/utils/constants";
import type { TransactionType } from "@/model/transaction-category";

export const transactionCategorySelect = { id: true, type: true, name: true, color: true, icon: true } as const;

export async function canUseTransactionCategory(userId: string, type: string, category: string, client: Prisma.TransactionClient | typeof prisma = prisma) {
  if (type !== "income" && type !== "expense") return false;
  if (builtInTransactionCategories(type).includes(category)) return true;

  return Boolean(await client.transactionCategory.findFirst({
    where: { id: category, userId, type },
    select: { id: true },
  }));
}

export function builtInTransactionCategories(type: TransactionType): readonly string[] {
  return type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
}
