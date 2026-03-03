-- CreateTable
CREATE TABLE "appointment_services" (
    "id" SERIAL NOT NULL,
    "appointment_id" INTEGER NOT NULL,
    "service_id" INTEGER NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "appointment_services_pkey" PRIMARY KEY ("id")
);

-- Migrate existing data: copy serviceId + price from appointments to appointment_services
INSERT INTO "appointment_services" ("appointment_id", "service_id", "price")
SELECT a."id", a."service_id", s."price"
FROM "appointments" a
JOIN "services" s ON a."service_id" = s."id";

-- DropForeignKey
ALTER TABLE "appointments" DROP CONSTRAINT IF EXISTS "appointments_service_id_fkey";

-- DropIndex
DROP INDEX IF EXISTS "appointments_service_id_idx";

-- AlterTable
ALTER TABLE "appointments" DROP COLUMN "service_id";

-- AddForeignKey
ALTER TABLE "appointment_services" ADD CONSTRAINT "appointment_services_appointment_id_fkey" FOREIGN KEY ("appointment_id") REFERENCES "appointments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointment_services" ADD CONSTRAINT "appointment_services_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "services"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
