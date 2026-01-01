/*
  Warnings:

  - Made the column `updated_at` on table `answer` required. This step will fail if there are existing NULL values in that column.
  - Made the column `updated_at` on table `document_text` required. This step will fail if there are existing NULL values in that column.
  - Made the column `updated_at` on table `gen_doc_section` required. This step will fail if there are existing NULL values in that column.
  - Made the column `updated_at` on table `meta_data` required. This step will fail if there are existing NULL values in that column.
  - Made the column `updated_at` on table `project` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "answer" ALTER COLUMN "updated_at" SET NOT NULL;

-- AlterTable
ALTER TABLE "document_text" ALTER COLUMN "updated_at" SET NOT NULL;

-- AlterTable
ALTER TABLE "gen_doc_section" ALTER COLUMN "updated_at" SET NOT NULL;

-- AlterTable
ALTER TABLE "meta_data" ALTER COLUMN "updated_at" SET NOT NULL;

-- AlterTable
ALTER TABLE "project" ALTER COLUMN "updated_at" SET NOT NULL;
