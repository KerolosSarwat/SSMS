/*
  Warnings:

  - You are about to drop the column `clinic_id` on the `services` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "RevenueType" AS ENUM ('FIXED', 'PERCENTAGE');

-- DropForeignKey
ALTER TABLE "services" DROP CONSTRAINT "services_clinic_id_fkey";

-- AlterTable
ALTER TABLE "doctors" ADD COLUMN     "specialization" TEXT;

-- AlterTable
ALTER TABLE "services" DROP COLUMN "clinic_id";

-- CreateTable
CREATE TABLE "doctor_service_settings" (
    "id" SERIAL NOT NULL,
    "doctor_id" INTEGER NOT NULL,
    "service_id" INTEGER NOT NULL,
    "revenue_type" "RevenueType" NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "doctor_service_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_ClinicToService" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "doctor_service_settings_doctor_id_service_id_key" ON "doctor_service_settings"("doctor_id", "service_id");

-- CreateIndex
CREATE UNIQUE INDEX "_ClinicToService_AB_unique" ON "_ClinicToService"("A", "B");

-- CreateIndex
CREATE INDEX "_ClinicToService_B_index" ON "_ClinicToService"("B");

-- AddForeignKey
ALTER TABLE "doctor_service_settings" ADD CONSTRAINT "doctor_service_settings_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "doctors"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "doctor_service_settings" ADD CONSTRAINT "doctor_service_settings_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ClinicToService" ADD CONSTRAINT "_ClinicToService_A_fkey" FOREIGN KEY ("A") REFERENCES "clinics"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ClinicToService" ADD CONSTRAINT "_ClinicToService_B_fkey" FOREIGN KEY ("B") REFERENCES "services"("id") ON DELETE CASCADE ON UPDATE CASCADE;
