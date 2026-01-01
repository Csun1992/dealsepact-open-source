import {
  getFormattedDateStringForPrompts,
  chatCompletionStructured,
  type AICallAttribution,
} from "../ai-calls/ai-call-utils";
import { zodResponseFormat } from "openai/helpers/zod.mjs";
import { z } from "zod";
import { getProjectMetadata } from "../routers/project-metadata/project-metadata-router";
import { MetadataKey } from "~/lib/types/project-metadata/types";

export const questionSchema = z.object({
  ID: z.number(),
  question: z.string(),
});

const questionGenerationSchema = z.object({
  questions: z.array(questionSchema),
});

export async function createQuestions(
  attribution: AICallAttribution,
  sectionName: string,
  narrative: string,
  questionNumber = 10,
) {
  const todayDate = getFormattedDateStringForPrompts();
  const companyDescription = await getProjectMetadata(
    attribution.project,
    MetadataKey.SUMMARY,
  );

  const prompt = `
  You are a managing director at an investment bank tasked with preparing a Confidential Information Memorandum (CIM) for an M&A process involving a company. Your role is to strategically craft a list of ${questionNumber} questions that will gather the necessary information to complete the ${sectionName} section of the CIM. 
    You questions should be a mix of both **Quantitative** (about financial or operational metrics) and **Qualitative** (such as about business models etc) questions.
  
    ## Requirements:
    - ${narrative}
    - Keep the granularity of the data in your question vague while be specific about the time frame of the data you request
    - Keep the questions short and simple. Do not mix different questions in one question with words like 'and', 'or' etc
    - Do not mix questions that ask historical metrics vs future projection. Separate these two types of questions 
    - Be specific to the industry and business model of the company.
    - Address key areas of interest for potential investors or acquirers.
    - Be actionable and concise to guide associates in collecting precise answers.
  
    ## Instructions:
    - Remember today's date is ${todayDate}. For financial metrics, ask questions that are more recent.
    - Output both questions and type of questions ('quantitative' or 'qualitative').
    - Give the most relevant ${questionNumber} questions.
  
    ## Output format: An array of question object with the following properties
    - ID: a unique number identifier for the question
    - question: The question that you came up with
  
    Below is a brief overview of the company:
    ${companyDescription}
  
    Write a clear and comprehensive list of questions tailored to the ${sectionName} section, considering the company's profile and the priorities of the M&A process.
  
    Questions:`.trim();
  const questionsResponse = await chatCompletionStructured(
    {
      name: "questionAgent",
      attribution,
      zod: {
        schema: questionGenerationSchema,
        name: "questionGenerationSchema",
      },
    },
    {
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0,
      response_format: zodResponseFormat(
        questionGenerationSchema,
        "questionGenerationSchema",
      ),
    },
  );
  return questionsResponse.questions;
}
