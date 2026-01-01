import {
  type AICallAttribution,
  type AICallQuestionType,
  chatCompletionLogged,
  chatCompletionStructured,
} from "~/server/api/ai-calls/ai-call-utils";
import { z } from "zod";
import { prisma } from "~/server/db";
import { AnswerSchema, type QnAPair } from "~/server/api/types/ai-qa.types";
import Logger from "~/server/utils/logger";
import ArrayUtil from "~/lib/utils/array-util";
import type { AnswerTyped, NoAnswerTyped } from "~/server/db.types";
import getQuestions from "../../questions";
import {
  type SubsectionContent,
  type SectionGenerationOutline,
  OUTLINE_KEY,
} from "~/lib/types/default-outline";
import MapUtil from "~/lib/utils/map-util";
import { MIME_TYPE_ROOT_WEBPAGE } from "~/lib/utils/mime-types";
import { getUserSetting } from "../../routers/user-setting/user-setting-router";
import { UserSettingKey } from "~/lib/types/user-setting/types";
import { type User } from "@prisma/client";

export function convertSubsectionContentToPrompt(
  content: SubsectionContent,
  headingLevel: number,
) {
  const heading = "#".repeat(headingLevel) + (headingLevel > 0 ? " " : "");
  return `${heading}Format: ${content.format}
${heading}Instructions: ${content.instruction}`;
}

export function convertOutlineToPrompt(
  outline: SectionGenerationOutline,
  headingLevel: number,
) {
  const heading = "#".repeat(headingLevel) + (headingLevel > 0 ? " " : "");
  return outline
    .map(
      (subsection) => `${heading}Title: ${subsection.title}
${subsection.content
  .map((content) => convertSubsectionContentToPrompt(content, headingLevel + 1))
  .join("\n")}
`,
    )
    .join("\n");
}

export async function findMissingQuestions_INTERNAL(
  attribution: AICallAttribution,
  narrative: string,
  questionsForAi: string[],
): Promise<{ questionsToAdd: string[]; questionIdxsToRemove: number[] }> {
  const SYSTEM_PROMPT = `
You are an AI designed to perform research functions for M&A activity.

You are responsible for performing research into a company for sale for a managing director. The managing director is writing a section of a Confidential Information Memorandum for the business. There is already a list of questions we have answers to as well as a narrative provided by the managing director.

The list of questions and answers may or may not have all of the information that is required to portray the narrative provided by the managing director.

Your task is to come up with a list of questions which when answered will give all the information required to fulfill the narrative provided by the managing director.

We only need the list of questions. Do not attempt to provide any answers.
`.trim();

  const INITIAL_USER_PROMPT_WITH_NARRATIVE_AND_QUESTIONS = `
# Narrative provided by managing director:
${narrative}

# Questions we already have answers to:
${questionsForAi.map((q, idx) => `${idx + 1}. ${q}`).join("\n")}

# Instructions
Given the narrative requested by the managing director and the questions we already have answers to, provide a list of questions that we need to answer to fulfill any explicit requests in the narrative that is not in the list of questions we already have answers to.

1. First state which information is explicitly requested and cite the narrative for each piece of information.  State if there are any questions which cover this request.
2. Also state which information is explicitly requested to be excluded, state which questions, if any, contain this information.

Let's first just break down the narrative.
- Do not output any questions.
- State the requests from the prompt as literally as possible.
- The prompt may contain no requests and may be gibberish.
- Do not infer or speculate as to what information might be requested for inclusion or excluded.
- If the prompt is extremely vague or nonsense, state that no information is request for inclusion or exclusion.

Be extremely concise. As concise as you can.
`.trim();
  const explicitlyRequestedInformationResult = await chatCompletionLogged(
    {
      name: "findMissingQuestionsGetExplicitlyRequestedInfo",
      attribution,
    },
    {
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: INITIAL_USER_PROMPT_WITH_NARRATIVE_AND_QUESTIONS,
        },
      ],
      temperature: 0.1,
    },
  );

  const [findMissingQuestionsResult, explicitExclusionResult] =
    await Promise.all([
      chatCompletionStructured(
        {
          name: "findMissingQuestions",
          zod: {
            schema: z.object({ questions: z.array(z.string()) }),
            name: "missingQuestions",
          },
          attribution,
        },
        {
          model: "gpt-4o",
          messages: [
            {
              role: "system",
              content: SYSTEM_PROMPT,
            },
            {
              role: "user",
              content: INITIAL_USER_PROMPT_WITH_NARRATIVE_AND_QUESTIONS,
            },
            {
              role: "assistant",
              content:
                explicitlyRequestedInformationResult.choices[0]?.message
                  .content,
            },
            {
              role: "user",
              content: `
For each explicitly requested piece of information that *does not* have any existing questions which cover it, state a question which would provide that information. The question should not assume any more than what is explicitly requested.

The final list of questions you output can contain 0 questions. It should contain 1 question per piece of explicitly requested information ONLY if it has no existing questions.

Modify the user's narrative as little as possible. Try to directly turn their request into a question with as few modifications to wording as is required to make it a gramatically correct question.

If the user's narrative is too vague to explicitly request information, do not output anything.
`.trim(),
            },
          ],
          temperature: 0,
        },
      ),

      chatCompletionStructured(
        {
          name: "findExplicitlyExcludedQuestions",
          zod: {
            schema: z.object({
              questionsExplicitlyRequestedToExclude: z.array(
                z.object({ question: z.string(), questionNumber: z.number() }),
              ),
            }),
            name: "questionsExplicitlyRequestedToExclude",
          },
          attribution,
        },
        {
          model: "gpt-4o",
          temperature: 0,
          messages: [
            {
              role: "system",
              content: SYSTEM_PROMPT,
            },
            {
              role: "user",
              content: INITIAL_USER_PROMPT_WITH_NARRATIVE_AND_QUESTIONS,
            },
            {
              role: "assistant",
              content:
                explicitlyRequestedInformationResult.choices[0]?.message
                  .content,
            },
            {
              role: "user",
              content: `
Which question numbers contain information that was explicitly requested to be not included? Output the numbers and questions as a JSON array.

The questions should be exact copies, character by character from the original question. Do not make any changes to even a single character.

Only output the questions that were explicitly requested to be removed. If the narrative is too vague to contain explicit requests, output an empty list.
`.trim(),
            },
          ],
        },
      ),
    ]);

  const questionIdxsToRemove =
    explicitExclusionResult.questionsExplicitlyRequestedToExclude
      .filter((q) => {
        const hasMatchingQuestionForRemoval =
          questionsForAi[q.questionNumber - 1] === q.question;
        if (!hasMatchingQuestionForRemoval) {
          Logger.error("question-removal-missing-matching-question", {
            data: {
              aiRemoveQuestion: q,
              answerAtIdx: {
                question: questionsForAi[q.questionNumber - 1] ?? null,
              },
              attribution,
            },
          });
        }
        return hasMatchingQuestionForRemoval;
      })
      .map((q) => q.questionNumber - 1);

  let questionsToAdd: string[] = [];
  if (findMissingQuestionsResult.questions.length > 0) {
    const findMissingQuestionsReformatQuestionsResult =
      await chatCompletionStructured(
        {
          name: "findMissingQuestionsReformatQuestions",
          zod: {
            schema: z.object({
              questions: z.array(z.string()),
            }),
            name: "reformatQuestionsSchema",
          },
          attribution,
        },
        {
          model: "gpt-4o",
          temperature: 0,
          messages: [
            {
              role: "system",
              content: `
You are an AI responsible for formatting questions to a specific format as much as is possible. The questions will be sent to another AI system that performs best when the questions follow a particular set of formatting rules.

# Rules:
1. Questions must reference absolute time frames not relative time frames. Currently it is year 2024. 
  - For example, if the question mentions "last 3 years" we should say the specific years.
  - Since it is currently in year 2024 so "last 3 years" should be changed to "2022, 2023 and 2024" and similar to other questions
2. Multi-part questions must be broken down into multiple questions.
  - For example, "What are the companies current assets and liabilities in the past two years?" should be broken down into two separate questions
    - "What are the companies current assets in 2023?"
    - "What are the companies current assets in 2024?"
    - "What are the companies current liabilities in 2023?"
    - "What are the companies current liabilities in 2024?"
`.trim(),
            },
            {
              role: "user",
              content: `
Reformat these questions following the rules above.

${findMissingQuestionsResult.questions.map((q, idx) => `${idx + 1}: ${q}`).join("\n")}
  `.trim(),
            },
          ],
        },
      );
    questionsToAdd = findMissingQuestionsReformatQuestionsResult.questions;
  }

  return {
    questionsToAdd,
    questionIdxsToRemove: questionIdxsToRemove,
  };
}

export async function answerWebsiteUrlQuestion(
  projectId: number,
  question: AICallQuestionType,
): Promise<AnswerTyped | null> {
  const rootWebpageFile = await prisma.file.findFirst({
    where: { project_id: projectId, mime_type: MIME_TYPE_ROOT_WEBPAGE },
  });
  if (rootWebpageFile == null) {
    return null;
  }
  const websiteUrl = rootWebpageFile?.name;

  return {
    answer_id: -1,
    project_id: projectId,
    question_key: question.questionKey,
    section: question.sections[0] ?? "",
    rephrased_question: question.question,
    answer_type: "Text",
    distance_to_original_question: 0,
    value: {
      evaluator: "no-ai",
      answerType: "Text",
      answer: {
        type: "Text",
        answer: websiteUrl,
      },
      answerAsASentence: `The website URL of the business is ${websiteUrl}.`,
      rephrasedQuestion: question.question,
      reasoning: "",
      source: {
        fileId: rootWebpageFile.id,
        pageNumber: null,
        documentTextId: null,
        chunkId: null,
      },
    },
    chain_of_thought_uuid: null,
    created_at: new Date(),
    updated_at: new Date(),
  };
}

async function retrieveUncachedAnswer(
  projectId: number,
  question: AICallQuestionType,
) {
  if (question.uncachedEvaluator === "business-website") {
    return await answerWebsiteUrlQuestion(projectId, question);
  }

  return null;
}

async function retrieveUncachedAnswers(
  questions: AICallQuestionType[],
  projectId: number,
  sectionType: string,
): Promise<AnswerTyped[]> {
  const questionsForThisSection = questions
    .filter((q) => q.sections.includes(sectionType))
    .filter((q) => q.uncachedEvaluator != null);

  const answers = await Promise.all(
    questionsForThisSection.map(
      async (q) => await retrieveUncachedAnswer(projectId, q),
    ),
  );

  return answers.filter((a) => a != null);
}

export async function retrieveAllAnswers(
  user: User,
  projectId: number,
  sectionType: string,
): Promise<(AnswerTyped | NoAnswerTyped)[]> {
  const outlineName =
    (await getUserSetting(user, UserSettingKey.OUTLINE_NAME)) ??
    OUTLINE_KEY.DEFAULT;

  const questions = getQuestions(outlineName);

  const cachedAnswers = await retrieveCachedAnswers(
    questions,
    projectId,
    sectionType,
  );
  const uncachedAnswers = await retrieveUncachedAnswers(
    questions,
    projectId,
    sectionType,
  );
  const allAnswers = [...cachedAnswers, ...uncachedAnswers];

  const questionsByKeyWithIdx = MapUtil.fromArray(
    questions.map((q, index) => ({ ...q, index })),
    (q) => q.questionKey,
  );

  return ArrayUtil.sortAscending(
    allAnswers,
    (a: AnswerTyped | NoAnswerTyped) =>
      questionsByKeyWithIdx.get(a.question_key)?.index ?? Infinity,
  );
}

export async function retrieveCachedAnswers(
  questions: AICallQuestionType[],
  projectId: number,
  sectionType: string,
): Promise<(AnswerTyped | NoAnswerTyped)[]> {
  const questionKeys = questions
    .filter((q) => q.sections.includes(sectionType))
    .map((q) => q.questionKey);
  const answers = await prisma.answer.findMany({
    where: { project_id: projectId, question_key: { in: questionKeys } },
  });

  const questionsByKeyWithIdx = MapUtil.fromArray(
    questions.map((q, index) => ({ ...q, index })),
    (q) => q.questionKey,
  );
  const answersWithTypedValue = answers.map((a) => {
    const value = AnswerSchema.or(z.null()).parse(a.value);
    return {
      ...a,
      value,
    };
  });

  return ArrayUtil.sortAscending(
    answersWithTypedValue,
    (a) => questionsByKeyWithIdx.get(a.question_key)?.index ?? Infinity,
  );
}

const narrativeParsingSchema = z.object({
  visualizationPreference: z.string(),
  otherPreference: z.string(),
  isVisualizationPreferenceAvailable: z.boolean(),
});
export async function parseNarrative(
  narrative: string,
  attribution: AICallAttribution,
): Promise<z.infer<typeof narrativeParsingSchema>> {
  if (narrative.trim().length === 0) {
    return {
      visualizationPreference: "None",
      otherPreference: "None",
      isVisualizationPreferenceAvailable: false,
    };
  }
  const prompt = `
    You are an experienced investment banker. You are writing CIM document for a business. The managing director gives you a preference for a section writing.
    Identify and separate the managing director's preferences into two categories: preferences for visualization strategies (e.g., charts or tables) explicitly mentioned, along with the data they should represent and other preferences or requirements.
    Stylistic or tone-related instructions should be categorized under other preferences and requirements.

    ## Example
      #### Preference of managing director: 
      "I prefer using bar charts to represent the sales data over the past 5 years. Additionally, I would like to see a table summarizing the key financial metrics for the last quarter.
      Give me a positive overview of the company and keep the tone really optimistically"

      #### Output:
      1. visualizationPreference: "I prefer using bar charts to represent the sales data over the past 5 years."
      2. otherPreference: "I would like to see a table summarizing the key financial metrics for the last quarter. Give me a positive overview of the company and keep the tone really optimistically"
      3. isVisualizationPreferenceAvailable: true

    ## Output:
    - Use direct quotes from the input where possible. But if the direct quotes are confusing or ill-structured, rephrase the prhase to make it more clear and easier to understand.
    - If no preference is specified for a category, output "None."
    - If the preference for visualization is not specified by the user, then set the 'isVisualizationPreferenceAvailable' to false, else set it to true
    - Handle vague or ambiguous preferences by including them in the "otherPreference" category.

    Preference of managing director: ${narrative}
  `.trim();
  const parsedPreference = await chatCompletionStructured(
    {
      name: "parseUserNarratives",
      zod: {
        schema: narrativeParsingSchema,
        name: "NarrativeParsingSchema",
      },
      attribution,
    },
    {
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: prompt,
        },
      ],
    },
  );
  return parsedPreference;
}

const userVisualizationPreferenceOutputSchema = z.object({
  rephrasedPreference: z.string(),
  sourceIDs: z.array(z.number()),
});

export async function getDataForUserVisualizationPreference(
  attribution: AICallAttribution,
  qAndAs: QnAPair[],
  visualizaitonPref: string,
) {
  const systemPrompt = `
  You are an experienced investment banker tasked with creating presentations based on the Confidential Information Memorandum (CIM). Your managing director provides instructions for visualizing specific data using plots or tables. However, some requested metrics or timeframes may be unavailable.

  ### Input
  1. **Managing Director's Instructions:** Preferences for visualizing specific dataset in a certain format (e.g., table or plot).
  2. **Available Data:** A list of question-answer pairs with the following properties:
   - "sourceID": Unique identifier for the data.
   - "question": The question to which the data is an answer.
   - "answer": The main data. But the data may be unavailable and will be indicated in this property.

  ### Instructions:
  1. For data requested by the managing director:
   - If the data is available, directly use it for the requested visualization.
   - If the data is unavailable, identify the most relevant available metric with a similar timeframe.
  2. Rephrase the original preference to reflect the substitution:
   - Maintain the original visualization style.
   - Clearly indicate the **new metric**, **timeframe** and **granularity** of the data.

  ### Output:
  1. **rephrasedPreference:** A rewritten preference of visualization strategies reflecting any substitutions or adjustments based on available data with the **metrics**, **timeframe** and **granularity**.
  2. **sourceIDs:** List of "sourceID" values for the data used in the rephrased preferences.

  ### Example
    #### Input 
      **Managing Director's Preference:**  
        "I prefer using bar charts to represent the sales data over the past 5 years. Additionally, I would like to see a table of EBITDA for the last quarter."

      **Available Data:**  
      - { sourceID: "1", question: "What is the sales data in the ", answer: "The sales data are available and are $200K in 2024" }
      - { sourceID: "2", question: "What is the sales data in the ", answer: "The sales data are available and are $300K in 2023" }
      - { sourceID: "3", question: "EBITDA (last quarter)", answer: "The EBITDA data is not found in the document." }
      - { sourceID: "4", question: "Net Operating Income (last month)", answer: "The net operating income are available and are $500K in 2022 and $300K in 2023" }

    #### Output:
    - rephrasedPreference: "Use bar charts to represent the sales data in 2023 and 2024. Use a table to show the Net Operating Income in 2022 and 2023."
    - sourceIDs: ["1", "2", "4"]

  ## Input 
  * Managing Director's requirement: ${visualizaitonPref}.
  * Available Data:
  ${qAndAs
    .map(
      (item) => `{
    sourceID: ${item.sourceID}, 
    question: ${item.answer.rephrasedQuestion}, 
    answer: ${item.answer.answerAsASentence}
  }`,
    )
    .join("\n")}

  ## Output:
  
  `.trim();

  const parsedPreference = await chatCompletionStructured(
    {
      name: "getVisualizationData",
      zod: {
        schema: userVisualizationPreferenceOutputSchema,
        name: "userVisualizationPreferenceOutputSchema",
      },
      attribution,
    },
    {
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
      ],
      temperature: 0,
    },
  );
  return parsedPreference;
}
