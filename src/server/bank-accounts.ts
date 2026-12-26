import { prisma } from "@/server/prisma";
import { recordedTransactions } from "@/server/recorded-transactions";
import { serializeBankAccount } from "@/utils/bank-accounts";
import type { BankAccountInput } from "@/model/bank-account";

export async function listBankAccounts(userId: string) {
  const accounts = await prisma.bankAccount.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
  });
  const [fromCounts, toCounts] = await Promise.all([
    prisma.transaction.groupBy({
      by: ["accountId"],
      where: { userId, accountId: { not: null }, AND: [recordedTransactions] },
      _count: { _all: true },
    }),
    prisma.transaction.groupBy({
      by: ["toAccountId"],
      where: { userId, toAccountId: { not: null }, AND: [recordedTransactions] },
      _count: { _all: true },
    }),
  ]);
  const counts = new Map<string, number>();
  for (const row of fromCounts) {
    if (row.accountId) counts.set(row.accountId, (counts.get(row.accountId) ?? 0) + row._count._all);
  }
  for (const row of toCounts) {
    if (row.toAccountId) counts.set(row.toAccountId, (counts.get(row.toAccountId) ?? 0) + row._count._all);
  }
  return accounts.map((account) => ({
    ...serializeBankAccount(account),
    transactionCount: counts.get(account.id) ?? 0,
  }));
}

export async function createBankAccount(userId: string, input: BankAccountInput) {
  return prisma.$transaction(async (tx) => {
    const last = await tx.bankAccount.aggregate({
      where: { userId },
      _max: { sortOrder: true },
    });
    const count = await tx.bankAccount.count({ where: { userId } });
    const makeDefault = input.isDefault === true || count === 0;
    if (makeDefault) {
      await tx.bankAccount.updateMany({ where: { userId, isDefault: true }, data: { isDefault: false } });
    }
    const account = await tx.bankAccount.create({
      data: {
        userId,
        bankSlug: input.bankSlug,
        name: input.name,
        balance: BigInt(input.balance),
        lastFourDigits: input.lastFourDigits,
        isDefault: makeDefault,
        sortOrder: (last._max.sortOrder ?? -1) + 1,
      },
    });
    return serializeBankAccount(account);
  });
}

export async function updateBankAccount(userId: string, id: string, input: Partial<BankAccountInput> & { balance?: string }) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.bankAccount.findFirst({ where: { id, userId } });
    if (!existing) return null;
    if (input.isDefault === true) {
      await tx.bankAccount.updateMany({ where: { userId, isDefault: true }, data: { isDefault: false } });
    }
    const account = await tx.bankAccount.update({
      where: { id: existing.id },
      data: {
        ...(input.bankSlug ? { bankSlug: input.bankSlug } : {}),
        ...(input.name ? { name: input.name } : {}),
        ...(input.balance != null ? { balance: BigInt(input.balance) } : {}),
        ...(input.lastFourDigits !== undefined ? { lastFourDigits: input.lastFourDigits } : {}),
        ...(input.isDefault != null ? { isDefault: input.isDefault } : {}),
      },
    });
    return serializeBankAccount(account);
  });
}

export async function deleteBankAccount(userId: string, id: string) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.bankAccount.findFirst({ where: { id, userId } });
    if (!existing) return false;
    await tx.bankAccount.delete({ where: { id: existing.id } });
    if (existing.isDefault) {
      const next = await tx.bankAccount.findFirst({
        where: { userId },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      });
      if (next) await tx.bankAccount.update({ where: { id: next.id }, data: { isDefault: true } });
    }
    return true;
  });
}
