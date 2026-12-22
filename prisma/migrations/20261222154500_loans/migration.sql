-- AlterTable
ALTER TABLE "Transaction" ADD COLUMN "loanPlanId" TEXT;

-- CreateTable
CREATE TABLE "LoanPlan" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "bank" TEXT NOT NULL,
    "principal" INTEGER NOT NULL,
    "annualRate" DOUBLE PRECISION NOT NULL,
    "months" INTEGER NOT NULL,
    "monthlyPayment" INTEGER NOT NULL,
    "startYear" INTEGER NOT NULL,
    "startMonth" INTEGER NOT NULL,
    "startDay" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LoanPlan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Transaction_userId_loanPlanId_idx" ON "Transaction"("userId", "loanPlanId");

-- CreateIndex
CREATE INDEX "LoanPlan_userId_idx" ON "LoanPlan"("userId");

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_loanPlanId_fkey" FOREIGN KEY ("loanPlanId") REFERENCES "LoanPlan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LoanPlan" ADD CONSTRAINT "LoanPlan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
