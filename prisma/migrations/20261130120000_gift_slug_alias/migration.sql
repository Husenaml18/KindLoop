-- CreateTable
CREATE TABLE "GiftSlugAlias" (
    "slug" TEXT NOT NULL,
    "giftId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GiftSlugAlias_pkey" PRIMARY KEY ("slug")
);

-- CreateIndex
CREATE INDEX "GiftSlugAlias_giftId_idx" ON "GiftSlugAlias"("giftId");

-- AddForeignKey
ALTER TABLE "GiftSlugAlias" ADD CONSTRAINT "GiftSlugAlias_giftId_fkey" FOREIGN KEY ("giftId") REFERENCES "Gift"("id") ON DELETE CASCADE ON UPDATE CASCADE;
