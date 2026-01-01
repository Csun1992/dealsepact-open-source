import {
  type AICallAttribution,
  type AICallQuestionType,
  getOpenAIClient,
} from "./ai-calls/ai-call-utils";
import { answerDataroomQuestionEndpoint } from "~/server/api/routers/files";
import { prisma } from "~/server/db";
import { cosineDistance } from "~/server/api/ai-calls/ai-embedding-utils";
import { Prisma } from "@prisma/client";

const EMBEDDING_MODEL = "text-embedding-3-large";

async function upsertAnswerUsingQuestionKey(
  projectId: number,
  questionKey: string,
  data: Prisma.AnswerCreateArgs["data"],
) {
  const existingAnswer = await prisma.answer.findFirst({
    where: { project_id: projectId, question_key: questionKey },
  });
  if (existingAnswer == null) {
    return await prisma.answer.create({
      data,
    });
  } else {
    return await prisma.answer.update({
      where: { answer_id: existingAnswer.answer_id },
      data,
    });
  }
}

export default async function getAnswer(
  attribution: AICallAttribution,
  questionObj: AICallQuestionType,
) {
  const { sections, questionKey, question } = questionObj;
  const section = sections[0];
  if (section == null) {
    throw new Error(
      "getAnswer could not find any sections for question obj " +
        JSON.stringify(questionObj),
    );
  }
  const answer = await answerDataroomQuestionEndpoint(
    prisma,
    attribution,
    question,
    { numAnswers: 4 },
  );
  if (answer == null || answer.answerAsASentence.length === 0) {
    await upsertAnswerUsingQuestionKey(attribution.project.id, questionKey, {
      project_id: attribution.project.id,
      question_key: questionKey,
      section: section,
      answer_type: "No Answer",
      rephrased_question: "",
      distance_to_original_question: 1,
      value: Prisma.JsonNull,
      chain_of_thought_uuid: attribution.chainOfThoughtUUID,
    });
    return null;
  }
  const { rephrasedQuestion, answerType } = answer;

  const response = await getOpenAIClient().embeddings.create({
    model: EMBEDDING_MODEL,
    input: [question, rephrasedQuestion],
  });
  const embeddingPair = response.data.map((item) => item.embedding);
  if (!embeddingPair[0] || !embeddingPair[1]) {
    throw new Error("Expected two embeddings");
  }
  const distance = cosineDistance(embeddingPair[0], embeddingPair[1]);

  const newAnswerRecord = await upsertAnswerUsingQuestionKey(
    attribution.project.id,
    questionKey,
    {
      project_id: attribution.project.id,
      answer_type: answerType,
      question_key: questionKey,
      rephrased_question: rephrasedQuestion,
      section: section,
      value: answer,
      distance_to_original_question: distance,
      chain_of_thought_uuid: attribution.chainOfThoughtUUID,
    },
  );
  return newAnswerRecord;
}
