/*
  Warnings:

  - The values [LOCATION_MAP,OTHER] on the enum `ImageCategory` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ImageCategory_new" AS ENUM ('ExecutiveSummary', 'BusinessOverview', 'ProductsAndServices', 'Operations', 'SalesAndMarketing', 'FinancialOverview', 'MarketOverview', 'PhotoGallery');
ALTER TABLE "image" ALTER COLUMN "image_category" TYPE "ImageCategory_new" USING ("image_category"::text::"ImageCategory_new");
ALTER TYPE "ImageCategory" RENAME TO "ImageCategory_old";
ALTER TYPE "ImageCategory_new" RENAME TO "ImageCategory";
DROP TYPE "ImageCategory_old";
COMMIT;
