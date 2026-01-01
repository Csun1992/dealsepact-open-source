-- CreateEnum
CREATE TYPE "AnswerType" AS ENUM ('Single Value', 'Multiple Values', 'Text');

-- CreateTable
CREATE TABLE "answer" (
    "answer_id" SERIAL NOT NULL,
    "project_id" INTEGER NOT NULL,
    "question_id" INTEGER NOT NULL,
    "question_key" TEXT NOT NULL,
    "rephrased_question" TEXT NOT NULL,
    "answer_type" "AnswerType" NOT NULL,
    "distance_to_original_question" DOUBLE PRECISION NOT NULL,
    "value" JSONB NOT NULL,

    CONSTRAINT "answer_pkey" PRIMARY KEY ("answer_id")
);

-- AddForeignKey
ALTER TABLE "answer" ADD CONSTRAINT "answer_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
