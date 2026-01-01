-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('INCOME_STATEMENT', 'BALANCE_SHEET', 'OTHER_TYPE');

-- AlterTable
ALTER TABLE "document_text" ADD COLUMN     "documentType" "DocumentType" DEFAULT 'OTHER_TYPE';
