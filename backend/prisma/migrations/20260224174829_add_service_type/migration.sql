-- CreateEnum
CREATE TYPE "ServiceType" AS ENUM ('SERVICE', 'SUPPLY');

-- AlterTable
ALTER TABLE "services" ADD COLUMN     "type" "ServiceType" NOT NULL DEFAULT 'SERVICE';
