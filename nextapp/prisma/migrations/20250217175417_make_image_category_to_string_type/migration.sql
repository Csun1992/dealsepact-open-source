/*
  Warnings:

  - The `image_category` column on the `image` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "image" DROP COLUMN "image_category",
ADD COLUMN     "image_category" TEXT;

-- DropEnum
DROP TYPE "ImageCategory";
