-- CreateEnum
CREATE TYPE "TransactionStatus" AS ENUM ('UNUSED', 'USED');

-- DropIndex
DROP INDEX "PaymentReceipt_transactionId_key";

-- AlterTable
ALTER TABLE "Ticket" ADD COLUMN     "needsClarification" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "FinancialTransaction" (
    "id" SERIAL NOT NULL,
    "transactionId" TEXT NOT NULL,
    "status" "TransactionStatus" NOT NULL DEFAULT 'UNUSED',
    "usedAt" TIMESTAMP(3),
    "usedByReceiptId" INTEGER,

    CONSTRAINT "FinancialTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FinancialTransaction_transactionId_key" ON "FinancialTransaction"("transactionId");

-- CreateIndex
CREATE UNIQUE INDEX "FinancialTransaction_usedByReceiptId_key" ON "FinancialTransaction"("usedByReceiptId");

-- CreateIndex
CREATE INDEX "PaymentReceipt_transactionId_idx" ON "PaymentReceipt"("transactionId");

-- CreateIndex
CREATE INDEX "Ticket_categoryId_idx" ON "Ticket"("categoryId");

-- AddForeignKey
ALTER TABLE "FinancialTransaction" ADD CONSTRAINT "FinancialTransaction_usedByReceiptId_fkey" FOREIGN KEY ("usedByReceiptId") REFERENCES "PaymentReceipt"("id") ON DELETE SET NULL ON UPDATE CASCADE;
