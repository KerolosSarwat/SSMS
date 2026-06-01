-- CreateEnum
CREATE TYPE "HmsChargeCategory" AS ENUM ('ACCOMMODATION', 'SERVICE', 'CONSUMABLE', 'OTHER');

-- CreateEnum
CREATE TYPE "ItemCategory" AS ENUM ('MEDICATION', 'SUPPLY', 'CONSUMABLE', 'OTHER');

-- CreateEnum
CREATE TYPE "ItemUnit" AS ENUM ('BOX', 'PIECE', 'VIAL', 'AMP', 'TABLET', 'BOTTLE', 'PACK', 'TUBE');

-- CreateEnum
CREATE TYPE "TransactionType" AS ENUM ('IN', 'OUT', 'ADJUSTMENT');

-- CreateEnum
CREATE TYPE "ShiftStatus" AS ENUM ('OPEN', 'HANDED_OVER', 'CLOSED');

-- AlterTable
ALTER TABLE "audit_logs" ADD COLUMN     "new_value" JSONB,
ADD COLUMN     "old_value" JSONB;

-- AlterTable
ALTER TABLE "hms_admissions" ADD COLUMN     "anesthesia_share" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "anesthesiologist_id" INTEGER,
ADD COLUMN     "base_package_price" DECIMAL(10,2),
ADD COLUMN     "consumables_amount" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN     "hospital_fee" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN     "hospital_share_net" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "is_locked" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "medical_supervision_rate" DECIMAL(10,2),
ADD COLUMN     "surgeon_commission_paid" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "surgeon_share" DECIMAL(12,2) NOT NULL DEFAULT 0,
ALTER COLUMN "total_amount" SET DATA TYPE DECIMAL(12,2),
ALTER COLUMN "total_paid" SET DATA TYPE DECIMAL(12,2);

-- AlterTable
ALTER TABLE "hms_extra_charges" ADD COLUMN     "category" "HmsChargeCategory" NOT NULL DEFAULT 'OTHER',
ADD COLUMN     "doctor_revenue_amount" DECIMAL(10,2),
ADD COLUMN     "hms_service_id" INTEGER,
ADD COLUMN     "inventory_batch_id" INTEGER,
ADD COLUMN     "inventory_item_id" INTEGER,
ADD COLUMN     "is_commissionable" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "is_voided" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "performer_doctor_id" INTEGER,
ADD COLUMN     "void_reason" TEXT,
ADD COLUMN     "voided_at" TIMESTAMP(3),
ALTER COLUMN "amount" SET DATA TYPE DECIMAL(12,2);

-- CreateTable
CREATE TABLE "hms_surgery_team" (
    "id" SERIAL NOT NULL,
    "admission_id" INTEGER NOT NULL,
    "doctor_id" INTEGER NOT NULL,
    "role" TEXT NOT NULL,
    "percentageShare" DECIMAL(5,2) NOT NULL,
    "fee_amount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "is_paid" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "hms_surgery_team_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hms_surgery_roles" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "default_share" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hms_surgery_roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hms_services" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "category" "HmsChargeCategory" NOT NULL DEFAULT 'SERVICE',
    "base_price" DECIMAL(10,2) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hms_services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hms_service_doctor_rules" (
    "id" SERIAL NOT NULL,
    "doctor_id" INTEGER NOT NULL,
    "hms_service_id" INTEGER NOT NULL,
    "revenue_type" "RevenueType" NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hms_service_doctor_rules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory_items" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "category" "ItemCategory" NOT NULL,
    "unit" "ItemUnit" NOT NULL DEFAULT 'PIECE',
    "cost_price" DECIMAL(12,2) NOT NULL,
    "selling_price" DECIMAL(12,2) NOT NULL,
    "description" TEXT,
    "reorder_level" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "is_commissionable" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inventory_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory_batches" (
    "id" SERIAL NOT NULL,
    "item_id" INTEGER NOT NULL,
    "batch_number" TEXT NOT NULL,
    "expiry_date" DATE NOT NULL,
    "stock_level" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "inventory_batches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory_transactions" (
    "id" SERIAL NOT NULL,
    "item_id" INTEGER NOT NULL,
    "batch_id" INTEGER,
    "type" "TransactionType" NOT NULL,
    "quantity" INTEGER NOT NULL,
    "referenceId" TEXT,
    "notes" TEXT,
    "user_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inventory_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hms_shifts" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "start_time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "end_time" TIMESTAMP(3),
    "initial_balance" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "cash_collected" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "card_collected" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "insurance_collected" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "status" "ShiftStatus" NOT NULL DEFAULT 'OPEN',
    "notes" TEXT,
    "handed_over_to_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hms_shifts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "hms_surgery_roles_name_key" ON "hms_surgery_roles"("name");

-- CreateIndex
CREATE UNIQUE INDEX "hms_services_name_key" ON "hms_services"("name");

-- CreateIndex
CREATE UNIQUE INDEX "hms_service_doctor_rules_doctor_id_hms_service_id_key" ON "hms_service_doctor_rules"("doctor_id", "hms_service_id");

-- CreateIndex
CREATE UNIQUE INDEX "inventory_items_name_key" ON "inventory_items"("name");

-- CreateIndex
CREATE UNIQUE INDEX "inventory_batches_item_id_batch_number_key" ON "inventory_batches"("item_id", "batch_number");

-- AddForeignKey
ALTER TABLE "hms_admissions" ADD CONSTRAINT "hms_admissions_anesthesiologist_id_fkey" FOREIGN KEY ("anesthesiologist_id") REFERENCES "doctors"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_extra_charges" ADD CONSTRAINT "hms_extra_charges_performer_doctor_id_fkey" FOREIGN KEY ("performer_doctor_id") REFERENCES "doctors"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_extra_charges" ADD CONSTRAINT "hms_extra_charges_hms_service_id_fkey" FOREIGN KEY ("hms_service_id") REFERENCES "hms_services"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_extra_charges" ADD CONSTRAINT "hms_extra_charges_inventory_item_id_fkey" FOREIGN KEY ("inventory_item_id") REFERENCES "inventory_items"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_surgery_team" ADD CONSTRAINT "hms_surgery_team_admission_id_fkey" FOREIGN KEY ("admission_id") REFERENCES "hms_admissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_surgery_team" ADD CONSTRAINT "hms_surgery_team_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "doctors"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_service_doctor_rules" ADD CONSTRAINT "hms_service_doctor_rules_doctor_id_fkey" FOREIGN KEY ("doctor_id") REFERENCES "doctors"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_service_doctor_rules" ADD CONSTRAINT "hms_service_doctor_rules_hms_service_id_fkey" FOREIGN KEY ("hms_service_id") REFERENCES "hms_services"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_batches" ADD CONSTRAINT "inventory_batches_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "inventory_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_transactions" ADD CONSTRAINT "inventory_transactions_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "inventory_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_transactions" ADD CONSTRAINT "inventory_transactions_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "inventory_batches"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventory_transactions" ADD CONSTRAINT "inventory_transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_shifts" ADD CONSTRAINT "hms_shifts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hms_shifts" ADD CONSTRAINT "hms_shifts_handed_over_to_id_fkey" FOREIGN KEY ("handed_over_to_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
