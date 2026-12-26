import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/server/prisma";
import { balanceDeltas, type LedgerTx } from "@/utils/tx-ledger";

type TxClient = Prisma.TransactionClient;

export async function defaultAccountId(userId: string, client: TxClient | typeof prisma = prisma) {
  const preferred = await client.bankAccount.findFirst({
    where: { userId, isDefault: true },
    orderBy: { sortOrder: "asc" },
    select: { id: true },
  });
  if (preferred) return preferred.id;
  const first = await client.bankAccount.findFirst({
    where: { userId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true },
  });
  return first?.id ?? null;
}

export async function ownedAccountId(userId: string, accountId: string | null | undefined, client: TxClient | typeof prisma = prisma) {
  if (!accountId) return null;
  const account = await client.bankAccount.findFirst({
    where: { id: accountId, userId },
    select: { id: true },
  });
  return account?.id ?? null;
}

export async function applyBalanceDeltas(client: TxClient, userId: string, tx: LedgerTx, direction: 1 | -1) {
  for (const row of balanceDeltas(tx)) {
    const account = await client.bankAccount.findFirst({
      where: { id: row.accountId, userId },
      select: { id: true, balance: true },
    });
    if (!account) continue;
    await client.bankAccount.update({
      where: { id: account.id },
      data: { balance: account.balance + row.delta * BigInt(direction) },
    });
  }
}

export async function resolvePostedAccountId(
  userId: string,
  raw: unknown,
  client: TxClient | typeof prisma = prisma,
) {
  if (raw === null || raw === "" || raw === "none") return null;
  if (typeof raw === "string" && raw.trim()) return ownedAccountId(userId, raw.trim(), client);
  return defaultAccountId(userId, client);
}
