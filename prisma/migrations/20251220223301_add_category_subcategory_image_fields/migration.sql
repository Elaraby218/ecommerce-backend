/*
  Warnings:

  - You are about to drop the column `image_data` on the `categories` table. All the data in the column will be lost.
  - You are about to drop the column `image_data` on the `product_images` table. All the data in the column will be lost.
  - You are about to drop the column `image_data` on the `subcategories` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "categories" DROP COLUMN "image_data";

-- AlterTable
ALTER TABLE "product_images" DROP COLUMN "image_data";

-- AlterTable
ALTER TABLE "subcategories" DROP COLUMN "image_data";
