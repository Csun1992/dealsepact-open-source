-- CreateEnum
CREATE TYPE "ProjectState" AS ENUM ('READY', 'NOT_READY');

-- AlterTable
ALTER TABLE "project" ADD COLUMN     "state" "ProjectState" NOT NULL DEFAULT 'NOT_READY';
