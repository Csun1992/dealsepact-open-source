/*
  Warnings:

  - The values [NOT_READY] on the enum `ProjectState` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ProjectState_new" AS ENUM ('CREATED', 'INDEXING', 'QUESTION_ANSWER_CACHING', 'WRITING', 'READY');
ALTER TABLE "project" ALTER COLUMN "state" DROP DEFAULT;
ALTER TABLE "project" ALTER COLUMN "state" TYPE "ProjectState_new" USING ("state"::text::"ProjectState_new");
ALTER TYPE "ProjectState" RENAME TO "ProjectState_old";
ALTER TYPE "ProjectState_new" RENAME TO "ProjectState";
DROP TYPE "ProjectState_old";
ALTER TABLE "project" ALTER COLUMN "state" SET DEFAULT 'CREATED';
COMMIT;

-- AlterTable
ALTER TABLE "project" ALTER COLUMN "state" SET DEFAULT 'CREATED';
