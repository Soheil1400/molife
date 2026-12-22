-- CreateTable
CREATE TABLE "Bank" (
    "id" TEXT NOT NULL,
    "fa" TEXT NOT NULL,
    "en" TEXT NOT NULL,
    "logo" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "Bank_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LoanOffer" (
    "id" TEXT NOT NULL,
    "bankId" TEXT NOT NULL,
    "titleFa" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "rate" DOUBLE PRECISION NOT NULL,
    "noteFa" TEXT NOT NULL,
    "noteEn" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "LoanOffer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LoanOffer_bankId_sortOrder_idx" ON "LoanOffer"("bankId", "sortOrder");

-- AddForeignKey
ALTER TABLE "LoanOffer" ADD CONSTRAINT "LoanOffer_bankId_fkey" FOREIGN KEY ("bankId") REFERENCES "Bank"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
