-- AlterTable
ALTER TABLE "User" ADD COLUMN     "followsCategories" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "followsTags" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "notifications" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Article" ADD COLUMN     "ads" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "breakingEnd" TIMESTAMP(3),
ADD COLUMN     "breakingStart" TIMESTAMP(3),
ADD COLUMN     "comments" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "credit" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "homepage" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "imageAlt" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "noindex" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "selected" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "source" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "subtitle" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Block" ADD COLUMN     "advertiser" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "campaign" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "categorySlugs" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "device" TEXT NOT NULL DEFAULT 'all',
ADD COLUMN     "newTab" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "selection" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "showMeta" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "showSummary" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "tagSlugs" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateTable
CREATE TABLE "LiveUpdate" (
    "id" TEXT NOT NULL,
    "articleId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LiveUpdate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LiveUpdate_articleId_createdAt_idx" ON "LiveUpdate"("articleId", "createdAt");

-- AddForeignKey
ALTER TABLE "LiveUpdate" ADD CONSTRAINT "LiveUpdate_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE;

