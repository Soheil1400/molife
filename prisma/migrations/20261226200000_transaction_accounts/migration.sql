-- AlterTable
ALTER TABLE "Transaction" ADD COLUMN "accountId" TEXT;
ALTER TABLE "Transaction" ADD COLUMN "toAccountId" TEXT;

-- CreateIndex
CREATE INDEX "Transaction_userId_accountId_idx" ON "Transaction"("userId", "accountId");
CREATE INDEX "Transaction_userId_toAccountId_idx" ON "Transaction"("userId", "toAccountId");

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "BankAccount"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_toAccountId_fkey" FOREIGN KEY ("toAccountId") REFERENCES "BankAccount"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Attach existing income and expense rows to the user's default account, or the first account if none is default.
-- Current account balances stay unchanged because they were entered as the live amounts.
UPDATE "Transaction" AS tx
SET "accountId" = COALESCE(
  (
    SELECT ba.id
    FROM "BankAccount" AS ba
    WHERE ba."userId" = tx."userId" AND ba."isDefault" = true
    ORDER BY ba."sortOrder" ASC
    LIMIT 1
  ),
  (
    SELECT ba.id
    FROM "BankAccount" AS ba
    WHERE ba."userId" = tx."userId"
    ORDER BY ba."sortOrder" ASC, ba."createdAt" ASC
    LIMIT 1
  )
)
WHERE tx."accountId" IS NULL
  AND tx.type IN ('income', 'expense');
