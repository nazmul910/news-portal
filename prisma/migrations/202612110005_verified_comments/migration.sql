-- AlterTable
ALTER TABLE "Message" ADD COLUMN     "verifiedEmail" TEXT;

-- CreateTable
CREATE TABLE "CommentCode" (
    "email" TEXT NOT NULL,
    "challenge" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommentCode_pkey" PRIMARY KEY ("email")
);

-- CreateTable
CREATE TABLE "Commenter" (
    "email" TEXT NOT NULL,
    "verifiedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Commenter_pkey" PRIMARY KEY ("email")
);

-- CreateTable
CREATE TABLE "CommentSession" (
    "token" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "expires" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommentSession_pkey" PRIMARY KEY ("token")
);

-- CreateIndex
CREATE UNIQUE INDEX "CommentCode_challenge_key" ON "CommentCode"("challenge");

-- CreateIndex
CREATE INDEX "CommentCode_expires_idx" ON "CommentCode"("expires");

-- CreateIndex
CREATE INDEX "CommentSession_expires_idx" ON "CommentSession"("expires");

-- CreateIndex
CREATE INDEX "Message_verifiedEmail_idx" ON "Message"("verifiedEmail");

-- AddForeignKey
ALTER TABLE "CommentSession" ADD CONSTRAINT "CommentSession_email_fkey" FOREIGN KEY ("email") REFERENCES "Commenter"("email") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_verifiedEmail_fkey" FOREIGN KEY ("verifiedEmail") REFERENCES "Commenter"("email") ON DELETE RESTRICT ON UPDATE CASCADE;
