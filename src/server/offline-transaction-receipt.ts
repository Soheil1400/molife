import { createHash } from "node:crypto";
import type { Prisma, Transaction } from "@/generated/prisma/client";
import { prisma } from "@/server/prisma";

export const validOperationId = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
export class ReceiptConflict extends Error {}

/** A receipt and its ledger mutation commit together. The key stays reserved after deletion. */
export async function createTransactionOnce(
  userId: string,
  operationId: string | null,
  body: string,
  create: (tx: Prisma.TransactionClient) => Promise<Transaction>,
) {
  if (!operationId) return prisma.$transaction(create);
  const requestHash = createHash("sha256").update(body).digest("hex");
  const where = { userId_operationId: { userId, operationId } };
  async function replay() {
    const receipt = await prisma.offlineTransactionReceipt.findUnique({ where });
    if (!receipt) return undefined;
    if (receipt.requestHash !== requestHash) throw new ReceiptConflict("operation_conflict");
    const transaction = await prisma.transaction.findFirst({ where: { id: receipt.transactionId, userId } });
    return { transaction };
  }
  const previous = await replay();
  if (previous) return previous.transaction;
  try {
    return await prisma.$transaction(async tx => {
      const transaction = await create(tx);
      await tx.offlineTransactionReceipt.create({ data: { userId, operationId, requestHash, transactionId: transaction.id } });
      return transaction;
    });
  } catch (error) {
    // Two tabs may replay the same operation concurrently. The losing DB
    // transaction rolls back its record AND balance changes before this lookup.
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      const previous = await replay();
      if (previous) return previous.transaction;
    }
    throw error;
  }
}
