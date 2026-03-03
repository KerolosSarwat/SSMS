-- AlterTable
ALTER TABLE "appointments" ADD COLUMN     "cancelled_by_user_id" INTEGER;

-- AlterTable
ALTER TABLE "system_settings" ADD COLUMN     "system_name" TEXT;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_cancelled_by_user_id_fkey" FOREIGN KEY ("cancelled_by_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
