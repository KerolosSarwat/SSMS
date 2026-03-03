-- AlterEnum
ALTER TYPE "InvoiceStatus" ADD VALUE 'PARTIALLY_PAID';

-- AlterTable
ALTER TABLE "invoices" ADD COLUMN     "paid_amount" DECIMAL(10,2) NOT NULL DEFAULT 0;
