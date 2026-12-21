/*
  Warnings:

  - You are about to drop the `MasterProduct` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Store` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."Store" DROP CONSTRAINT "Store_managerId_fkey";

-- DropTable
DROP TABLE "public"."MasterProduct";

-- DropTable
DROP TABLE "public"."Store";

-- CreateTable
CREATE TABLE "public"."master_product" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "shortDescription" TEXT,
    "description" TEXT,
    "categories" TEXT[],
    "subcategories" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "mrp" DECIMAL(10,2) NOT NULL,
    "sellingPrice" DECIMAL(10,2) NOT NULL,
    "tax" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "weight" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "shelfLife" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "thumbnail" TEXT,
    "galleryImages" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "numberOfTimesBuy" INTEGER NOT NULL DEFAULT 0,
    "totalSold" INTEGER NOT NULL DEFAULT 0,
    "totalRevenue" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "averageRating" DECIMAL(3,2) NOT NULL DEFAULT 0,
    "numberOfReviews" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "master_product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."store_product" (
    "id" TEXT NOT NULL,
    "storeId" TEXT NOT NULL,
    "masterProductId" TEXT NOT NULL,
    "sellingPrice" DECIMAL(10,2) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "reservedStock" INTEGER NOT NULL DEFAULT 0,
    "lowStockLimit" INTEGER NOT NULL DEFAULT 5,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "store_product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."store" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "managerId" TEXT,
    "email" TEXT,
    "phone" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "pincode" TEXT NOT NULL,
    "country" TEXT NOT NULL DEFAULT 'India',
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "serviceRadiusKm" DOUBLE PRECISION NOT NULL DEFAULT 5,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "store_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "master_product_name_key" ON "public"."master_product"("name");

-- CreateIndex
CREATE UNIQUE INDEX "master_product_slug_key" ON "public"."master_product"("slug");

-- CreateIndex
CREATE INDEX "store_product_storeId_idx" ON "public"."store_product"("storeId");

-- CreateIndex
CREATE INDEX "store_product_masterProductId_idx" ON "public"."store_product"("masterProductId");

-- CreateIndex
CREATE UNIQUE INDEX "store_product_storeId_masterProductId_key" ON "public"."store_product"("storeId", "masterProductId");

-- CreateIndex
CREATE UNIQUE INDEX "store_slug_key" ON "public"."store"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "store_managerId_key" ON "public"."store"("managerId");

-- CreateIndex
CREATE INDEX "store_managerId_idx" ON "public"."store"("managerId");

-- CreateIndex
CREATE INDEX "store_isActive_idx" ON "public"."store"("isActive");

-- CreateIndex
CREATE INDEX "store_latitude_longitude_idx" ON "public"."store"("latitude", "longitude");

-- AddForeignKey
ALTER TABLE "public"."store_product" ADD CONSTRAINT "store_product_masterProductId_fkey" FOREIGN KEY ("masterProductId") REFERENCES "public"."master_product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."store_product" ADD CONSTRAINT "store_product_storeId_fkey" FOREIGN KEY ("storeId") REFERENCES "public"."store"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."store" ADD CONSTRAINT "store_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
