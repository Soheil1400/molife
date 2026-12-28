CREATE TABLE "OfflineTransactionReceipt" (
    "userId" TEXT NOT NULL,
    "operationId" TEXT NOT NULL,
    "requestHash" TEXT NOT NULL,
    "transactionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "OfflineTransactionReceipt_pkey" PRIMARY KEY ("userId", "operationId")
);
ALTER TABLE "OfflineTransactionReceipt" ADD CONSTRAINT "OfflineTransactionReceipt_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
