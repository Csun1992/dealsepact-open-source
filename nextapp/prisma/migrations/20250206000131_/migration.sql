/*
  Warnings:

  - You are about to drop the column `documentType` on the `document_text` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "document_text" DROP COLUMN "documentType",
ADD COLUMN     "document_type" "DocumentType" DEFAULT 'OTHER_TYPE';
