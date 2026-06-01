-- AlterTable
ALTER TABLE "hms_admissions" ADD COLUMN     "doctor_id" INTEGER;

-- AddForeignKey
ALTER TABLE "hms_admissions" ADD CONSTRAINT "hms_admissions_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "doctors"("id") ON DELETE SET NULL ON UPDATE CASCADE;
