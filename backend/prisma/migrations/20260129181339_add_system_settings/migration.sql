-- CreateTable
CREATE TABLE "system_settings" (
    "id" SERIAL NOT NULL,
    "paperSize" TEXT NOT NULL DEFAULT 'A6',
    "header_image_url" TEXT,
    "printLanguage" TEXT NOT NULL DEFAULT 'en',
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_settings_pkey" PRIMARY KEY ("id")
);
