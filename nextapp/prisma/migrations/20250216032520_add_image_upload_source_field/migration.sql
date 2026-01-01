-- CreateEnum
CREATE TYPE "ImageUploadSource" AS ENUM ('CONTEXTUAL_UPLOAD', 'FILE_DUMP');

-- AlterTable
ALTER TABLE "image" ADD COLUMN     "upload_source" "ImageUploadSource" NOT NULL DEFAULT 'FILE_DUMP';
