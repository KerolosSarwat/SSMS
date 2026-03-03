/*
  Warnings:

  - A unique constraint covering the columns `[reservation_number]` on the table `appointments` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[ticket_id]` on the table `appointments` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `reservation_number` to the `appointments` table without a default value. This is not possible if the table is not empty.
  - The required column `ticket_id` was added to the `appointments` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.

*/
-- AlterTable
ALTER TABLE "appointments" ADD COLUMN     "reservation_number" TEXT NOT NULL,
ADD COLUMN     "ticket_id" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "appointments_reservation_number_key" ON "appointments"("reservation_number");

-- CreateIndex
CREATE UNIQUE INDEX "appointments_ticket_id_key" ON "appointments"("ticket_id");
