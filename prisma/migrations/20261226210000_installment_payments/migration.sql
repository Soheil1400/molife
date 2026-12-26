-- Existing installment rows already affected balances and expenses, so they stay paid.
ALTER TABLE "Transaction" ADD COLUMN "installmentPaidAt" TIMESTAMP(3);

UPDATE "Transaction"
SET "installmentPaidAt" = COALESCE("createdAt", NOW())
WHERE "installmentPlanId" IS NOT NULL;
