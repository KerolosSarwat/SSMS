-- AlterTable
ALTER TABLE "patients" ADD COLUMN     "external_party_id" INTEGER;

-- CreateTable
CREATE TABLE "external_parties" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "discount_rate" DECIMAL(5,2) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "external_parties_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "external_parties_name_key" ON "external_parties"("name");

-- AddForeignKey
ALTER TABLE "patients" ADD CONSTRAINT "patients_external_party_id_fkey" FOREIGN KEY ("external_party_id") REFERENCES "external_parties"("id") ON DELETE SET NULL ON UPDATE CASCADE;
