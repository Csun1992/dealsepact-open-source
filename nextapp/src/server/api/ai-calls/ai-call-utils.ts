import { OpenAI } from "openai";
import FirecrawlApp from "@mendable/firecrawl-js";
import { env } from "~/env";
import { v4 as uuidv4 } from "uuid";
import { type RequestOptions } from "openai/core.mjs";
import { prisma } from "~/server/db";
import { z } from "zod";
import { zodResponseFormat } from "openai/helpers/zod.mjs";
import { ProjectSchema, UserSchema } from "prisma/generated/zod";
import { HTTP_STATUS_429_TOO_MANY_REQUESTS } from "~/lib/utils/http-status-codes";
import { formatError, invariant, safeParseInt, sleep } from "~/lib/utils/utils";
import Logger from "~/server/utils/logger";

export const AICallAttributionSchema = z.object({
  user: UserSchema,
  project: ProjectSchema,
  chainOfThoughtUUID: z.string().optional(),
});
export type AICallAttribution = z.infer<typeof AICallAttributionSchema>;

export const AICallQuestionSchema = z.object({
  sections: z.array(z.string()),
  questionKey: z.string(),
  question: z.string(),
});

type UncachedQuestionEvaluator = "business-website";
export interface AICallQuestionType
  extends z.infer<typeof AICallQuestionSchema> {
  uncachedEvaluator?: UncachedQuestionEvaluator;
}

export async function chatCompletionStructured<ZodInput extends z.ZodSchema>(
  logConfig: {
    name: string;
    zod: { schema: ZodInput; name: string };
    attribution: AICallAttribution;
    version?: number;
  },
  body: OpenAI.Chat.Completions.ChatCompletionCreateParamsNonStreaming,
  options?: RequestOptions,
  loggingOptions?: { __HACKY_DISABLE_AI_CALL_LOGGING: boolean },
): Promise<z.infer<ZodInput>> {
  const {
    zod: { schema, name },
    ...restOfLogConfig
  } = logConfig;
  const response = await chatCompletionLogged(
    restOfLogConfig,
    { ...body, response_format: zodResponseFormat(schema, name) },
    options,
    loggingOptions,
  );
  const content = response.choices[0]?.message.content;

  let contentObject;
  try {
    contentObject = JSON.parse(content ?? "") as unknown;
  } catch (error) {
    Logger.error("failed-to-parse-gpt-call-output-ill-formatted-json", {
      error,
      data: {
        gpt_output: content ?? null,
        zodName: name,
        callName: logConfig.name,
        attribution: logConfig.attribution,
      },
    });
    let newBody = body;
    if (!body.model.includes("o1")) {
      newBody = { ...body, temperature: 0.5 };
    }
    const retryResponse = await chatCompletionLogged(
      restOfLogConfig,
      { ...newBody, response_format: zodResponseFormat(schema, name) },
      options,
      loggingOptions,
    );
    const retryContent = retryResponse.choices[0]?.message.content;

    try {
      contentObject = JSON.parse(retryContent ?? "") as unknown;
    } catch (error) {
      Logger.error("failed-to-parse-gpt-call-output-ill-formatted-json", {
        error,
        data: {
          gpt_output: retryContent ?? null,
          zodName: name,
          callName: logConfig.name,
          attribution: logConfig.attribution,
        },
      });
      throw new Error("GPT Fucked Up the output");
    }
  }

  const parsed = schema.safeParse(contentObject);
  if (!parsed.success) {
    throw new Error(
      "Failed to parse LLM response to zod schema for chatCompletedStructured",
    );
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return parsed.data;
}

export async function chatCompletionLogged(
  logConfig: {
    name: string;
    version?: number;
    attribution: AICallAttribution;
  },
  body: OpenAI.Chat.Completions.ChatCompletionCreateParamsNonStreaming,
  options?: RequestOptions,
  loggingOptions?: { __HACKY_DISABLE_AI_CALL_LOGGING: boolean },
) {
  const openai = new OpenAI({
    apiKey: env.OPENAI_API_KEY,
  });
  const timeBeforeCall = new Date();
  const MAX_ATTEMPTS = 10;
  let response: OpenAI.Chat.Completions.ChatCompletion | null = null;
  let latestError;
  const BASE_RATE_LIMIT_DELAY_MS = 10_000;
  const MAX_RATE_LIMIT_DELAY_MS = 120_000;
  for (
    let attempt = 1;
    attempt <= MAX_ATTEMPTS && response == null;
    attempt++
  ) {
    try {
      response = await openai.chat.completions.create(body, options);
    } catch (error) {
      latestError = error;
      if (
        ((error instanceof OpenAI.APIError &&
          error.status === HTTP_STATUS_429_TOO_MANY_REQUESTS) ||
          error instanceof OpenAI.RateLimitError) &&
        attempt < MAX_ATTEMPTS
      ) {
        const exponentialBaseDelay =
          BASE_RATE_LIMIT_DELAY_MS * Math.pow(2, attempt - 1);
        const exponentialJitter = Math.random() * exponentialBaseDelay;
        const exponentialBackoffDelay = Math.min(
          exponentialBaseDelay + exponentialJitter,
          MAX_RATE_LIMIT_DELAY_MS,
        );
        const retryAfterMs =
          safeParseInt(error.headers?.["retry-after-ms"]) ?? 0;
        const retryAfterDelay = retryAfterMs * (1 + Math.random());
        const backoffDelay = Math.max(retryAfterDelay, exponentialBackoffDelay);
        console.log(
          `${logConfig.name} - OpenAI Rate Limit Hit - backoff for ${(backoffDelay / 1000).toFixed(1)} seconds`,
        );
        await sleep(backoffDelay);
      } else {
        throw error;
      }
    }
  }
  invariant(
    response != null,
    "We would have thrown in final iteration of catch block if response was null " +
      formatError(latestError),
  );
  const timeAfterCallFinished = new Date();
  const aiCallDurationInMilliseconds =
    timeAfterCallFinished.getTime() - timeBeforeCall.getTime();
  if (loggingOptions?.__HACKY_DISABLE_AI_CALL_LOGGING) {
    return response;
  }

  setTimeout(async () => {
    if ("__ATTRIBUTION_HACKY_SKIP_LOGGING" in logConfig.attribution) {
      return;
    }
    const userId = logConfig.attribution.user.id;
    const projectId =
      typeof logConfig.attribution.project === "number"
        ? logConfig.attribution.project
        : logConfig.attribution.project.id;
    await prisma.aICall.create({
      data: {
        chain_of_thought_uuid:
          logConfig.attribution.chainOfThoughtUUID ?? uuidv4(),
        version: logConfig.version ?? 1,
        purpose: logConfig.name,
        prompt: JSON.parse(JSON.stringify(body)),
        response: JSON.parse(JSON.stringify(response)),
        user_id: userId,
        project_id: projectId,
        duration_ms: aiCallDurationInMilliseconds,
      },
    });
  }, 0);

  return response;
}

export function getOpenAIClient() {
  const openai = new OpenAI({
    apiKey: env.OPENAI_API_KEY,
  });
  return openai;
}

export function getFireCrawlerClient() {
  const app = new FirecrawlApp({ apiKey: env.FIRECRAWLER_API_KEY });
  return app;
}

export function getFormattedDateStringForPrompts() {
  return new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

/**
 * Get the rank suffix for a given number and return the formatted rank string.
 *
 * The function appends the appropriate suffix (`st`, `nd`, `rd`, `th`)
 * to the provided number based on its value.
 *
 * Special cases for numbers ending in 11, 12, or 13 are handled
 * to always return `th` (e.g., 11th, 12th, 13th).
 *
 * Examples:
 * - `1 => "1st"`
 * - `2 => "2nd"`
 * - `3 => "3rd"`
 * - `11 => "11th"`
 * - `21 => "21st"`
 * - `22 => "22nd"`
 * - `113 => "113th"`
 *
 * @param num - The input number to determine its rank.
 * @returns A string representing the number with the appropriate rank suffix.
 */
export function getRankString(num: number): string {
  const suffixes = ["th", "st", "nd", "rd"];
  const v = num % 100;

  const suffix =
    v >= 11 && v <= 13 ? suffixes[0] : suffixes[num % 10 < 4 ? num % 10 : 0];

  return `${num}${suffix}`;
}

const cleanQuanlitativeAnswerSchema = z.object({
  cleaned_answer: z.string(),
});
export async function cleanQualitativeAnswer(
  answerAsSentence: string,
  rephrased_question: string,
  attribution: AICallAttribution,
) {
  const SYSTEM_PROMPT = `
  You will be given a question and answer pair. 
  - You need to clean the answer so that the it answers the questions consicely and exactly.
  - Remove any phrases like "The document does not contain XXX information" to keep the answer concise.
  - If the entire answer is something like "The document does not provide answer to the question", then output empty string ''
  - Output the cleaned answer only without any explanation or filler words.
 
  ## Input:
  - Question: ${rephrased_question}
  - Answer: ${answerAsSentence}
  ##Output:
  `.trim();

  const response = await chatCompletionStructured(
    {
      name: "cleanQualitativeAnswer",
      zod: {
        schema: cleanQuanlitativeAnswerSchema,
        name: "cleanQuanlitativeAnswerSchema",
      },
      attribution,
    },
    {
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT,
        },
      ],
      temperature: 0,
    },
  );
  return response.cleaned_answer;
}
