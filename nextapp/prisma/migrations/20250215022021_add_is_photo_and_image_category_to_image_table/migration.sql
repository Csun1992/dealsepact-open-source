/*
  Warnings:

  - Added the required column `image_category` to the `image` table without a default value. This is not possible if the table is not empty.
  - Added the required column `is_photo` to the `image` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ImageCategory" AS ENUM ('LOCATION_MAP', 'OTHER');

-- AlterTable
ALTER TABLE "image" ADD COLUMN     "image_category" "ImageCategory" NOT NULL,
ADD COLUMN     "is_photo" BOOLEAN NOT NULL;
