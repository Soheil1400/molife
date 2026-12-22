-- CreateTable
CREATE TABLE "MarketCategory" (
    "id" TEXT NOT NULL,
    "fa" TEXT NOT NULL,
    "en" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "MarketCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarketItem" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "fa" TEXT NOT NULL,
    "en" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "logo" TEXT NOT NULL,
    "keywords" TEXT,
    "descriptionFa" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,

    CONSTRAINT "MarketItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MarketItem_categoryId_sortOrder_idx" ON "MarketItem"("categoryId", "sortOrder");

-- AddForeignKey
ALTER TABLE "MarketItem" ADD CONSTRAINT "MarketItem_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "MarketCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
