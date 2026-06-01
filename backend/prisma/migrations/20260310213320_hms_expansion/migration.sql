-- CreateEnum
CREATE TYPE "AdmissionType" AS ENUM ('WARD', 'SURGERY', 'NURSERY');

-- CreateEnum
CREATE TYPE "AdmissionStatus" AS ENUM ('ACTIVE', 'DISCHARGED', 'TRANSFERRED');

-- CreateEnum
CREATE TYPE "BedStatus" AS ENUM ('AVAILABLE', 'OCCUPIED', 'NEEDS_CLEANING');

-- CreateEnum
CREATE TYPE "BillingMode" AS ENUM ('CASH', 'INSURANCE');

-- CreateTable
CREATE TABLE "rooms_beds" (
    "id" SERIAL NOT NULL,
    "ward" TEXT NOT NULL,
    "room_number" TEXT NOT NULL,
    "bed_label" TEXT NOT NULL,
    "status" "BedStatus" NOT NULL DEFAULT 'AVAILABLE',
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rooms_beds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "visiting_doctors" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "specialization" TEXT,
    "phone" TEXT,
    "linked_doctor_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "visiting_doctors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "surgery_packages" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "price" DECIMAL(10,2) NOT NULL,
    "doctor_fee" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "surgery_packages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hms_admissions" (
    "id" SERIAL NOT NULL,
    "admission_number" TEXT NOT NULL,
    "patient_id" INTEGER NOT NULL,
    "admission_type" "AdmissionType" NOT NULL,
    "status" "AdmissionStatus" NOT NULL DEFAULT 'ACTIVE',
    "billing_mode" "BillingMode" NOT NULL DEFAULT 'CASH',
    "external_party_id" INTEGER,
    "coverage_override" DECIMAL(5,2),
    "bed_id" INTEGER,
    "nightly_rate" DECIMAL(10,2),
    "surgery_package_id" INTEGER,
    "visiting_doctor_id" INTEGER,
    "surgeon_fee_actual" DECIMAL(10,2),
    "mother_admission_id" INTEGER,
    "admitted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "discharged_at" TIMESTAMP(3),
    "total_amount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "total_paid" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "notes" TEXT,
    "created_by_user_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hms_admissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hms_admission_payments" (
    "id" SERIAL NOT NULL,
    "admission_id" INTEGER NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "payment_method" "PaymentMethod" NOT NULL,
    "note" TEXT,
    "collected_by_user_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "hms_admission_payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hms_extra_charges" (
    "id" SERIAL NOT NULL,
    "admission_id" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "is_automatic" BOOLEAN NOT NULL DEFAULT false,
    "charged_by_user_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "hms_extra_charges_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "rooms_beds_ward_room_number_bed_label_key" ON "rooms_beds"("ward", "room_number", "bed_label");

-- CreateIndex
CREATE UNIQUE INDEX "hms_admissions_admission_number_key" ON "hms_admissions"("admission_number");

-- CreateIndex
CREATE INDEX "hms_admissions_patient_id_idx" ON "hms_admissions"("patient_id");

-- CreateIndex
CREATE INDEX "hms_admissions_status_idx" ON "hms_admissions"("status");

-- CreateIndex
CREATE INDEX "hms_admissions_admission_type_idx" ON "hms_admissions"("admission_type");

-- AddForeignKey
ALTER TABLE "visiting_doctors" ADD CONSTRAINT "visiting_doctors_linked_doctor_id_fkey" FOREIGN KEY ("linked_doctor_id") REFERENCES "doctors"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_admissions" ADD CONSTRAINT "hms_admissions_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_admissions" ADD CONSTRAINT "hms_admissions_external_party_id_fkey" FOREIGN KEY ("external_party_id") REFERENCES "external_parties"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_admissions" ADD CONSTRAINT "hms_admissions_bed_id_fkey" FOREIGN KEY ("bed_id") REFERENCES "rooms_beds"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_admissions" ADD CONSTRAINT "hms_admissions_surgery_package_id_fkey" FOREIGN KEY ("surgery_package_id") REFERENCES "surgery_packages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_admissions" ADD CONSTRAINT "hms_admissions_visiting_doctor_id_fkey" FOREIGN KEY ("visiting_doctor_id") REFERENCES "visiting_doctors"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_admissions" ADD CONSTRAINT "hms_admissions_mother_admission_id_fkey" FOREIGN KEY ("mother_admission_id") REFERENCES "hms_admissions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_admissions" ADD CONSTRAINT "hms_admissions_created_by_user_id_fkey" FOREIGN KEY ("created_by_user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_admission_payments" ADD CONSTRAINT "hms_admission_payments_admission_id_fkey" FOREIGN KEY ("admission_id") REFERENCES "hms_admissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_admission_payments" ADD CONSTRAINT "hms_admission_payments_collected_by_user_id_fkey" FOREIGN KEY ("collected_by_user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_extra_charges" ADD CONSTRAINT "hms_extra_charges_admission_id_fkey" FOREIGN KEY ("admission_id") REFERENCES "hms_admissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
