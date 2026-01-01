/*
  Warnings:

  - Added the required column `section` to the `answer` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `answer_type` on the `answer` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "answer" ADD COLUMN     "section" TEXT NOT NULL,
DROP COLUMN "answer_type",
ADD COLUMN     "answer_type" TEXT NOT NULL;

-- DropEnum
DROP TYPE "AnswerType";
