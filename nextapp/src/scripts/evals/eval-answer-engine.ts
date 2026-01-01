import { type User } from "@prisma/client";
import { v4 } from "uuid";
import ArrayUtil from "~/lib/utils/array-util";
import { deeplog } from "~/lib/utils/utils";
import { convertToPaddedMarkdownTable } from "~/lib/utils/workbook";
import {
  cosineDistance,
  getTextEmbeddings,
} from "~/server/api/ai-calls/ai-embedding-utils";
import { answerDataroomQuestionEndpoint } from "~/server/api/routers/files";
import {
  type SingleValueAnswer,
  type Answer,
} from "~/server/api/types/ai-qa.types";
import { prisma } from "~/server/db";
import { coerceNumberArray, scriptYargs } from "../utils/script-utils";
import {
  type AICallAttribution,
  chatCompletionStructured,
} from "~/server/api/ai-calls/ai-call-utils";
import { z } from "zod";

const argv = scriptYargs().option("question-idxs", {
  type: "array",
  description: "Array of indexes for the evals you want to run",
  demandOption: false,
  coerce: coerceNumberArray,
}).argv;

const DUMMY_USER: User = {
  id: "eval-answer-engine",
  name: "dummy",
  email: null,
  emailVerified: null,
  image: null,
  credits: 1,
  phone_number: null,
  office_address: null,
  office_city: null,
  office_state: null,
  office_zip: null,
  business_website: null,
  cim_cover_email: null,
};

const DUMMY_ATTRIBUTION: AICallAttribution = {
  user: DUMMY_USER,
  // @ts-ignore
  project: { id: 0 },
};

interface EvalBase {
  projectId: number;
  question: string;
  expectedAnswerType: "Single Value" | "Multiple Values" | "Text" | "No Answer";
}

interface MultipleValuesEval extends EvalBase {
  expectedAnswerType: "Multiple Values";
  expectedAnswer: {
    value: { labelIncludes: (string | string[])[]; value: number }[];
  };
}

interface SingleValueEval extends EvalBase {
  expectedAnswerType: "Single Value";
  expectedAnswer: {
    value: number;
  };
}

const TEXT_ANSWER_OBJECTIVE_THRESHOLD = 0.9;
const TEXT_ANSWER_SUBJECTIVE_THRESHOLD = 0.6;
interface TextEval extends EvalBase {
  expectedAnswerType: "Text";
  expectedAnswer: {
    value: string;
  };
  cosineSimilarityThreshold: number;
}

interface NoAnswerEval extends EvalBase {
  expectedAnswerType: "No Answer";
}
type Eval = MultipleValuesEval | SingleValueEval | TextEval | NoAnswerEval;

/**
 * Should be a project with 2 files for MLF - teaser and XLSX.
 */

const MLF_PROJECT_ID = 14;

const EVALS: Eval[] = [
  /**
   * EXECUTIVE SUMMARY
   */
  {
    projectId: MLF_PROJECT_ID,
    question: "What are the key highlights of the company?",
    expectedAnswerType: "Text",
    cosineSimilarityThreshold: TEXT_ANSWER_SUBJECTIVE_THRESHOLD,
    expectedAnswer: {
      value: `
➢ Top 5 customers are 7.6% of total for 2022.
➢ Prominent & Dominate player in the custom modular furniture
industry .
➢ 25+% sales growth every year, last 5 years
➢ Well established reputation.
➢ Product line diversification.
➢ Fast delivery vs made overseas.
➢ Prototype delivery among the best.
➢ Well-equipped shop.
➢ State of the Art technology.
➢ Limited to none for competition with Made in America production.`,
    },
  },
  // {
  //   projectId: MLF_PROJECT_ID,
  //   question: "What is the company's mission and vision?",
  //   expectedAnswerType: "Text",
  //   expectedAnswer: {
  //     value: null,
  //   },
  // },
  {
    projectId: MLF_PROJECT_ID,
    question: "What is 2023's revenue?",
    expectedAnswerType: "Single Value",
    expectedAnswer: {
      value: 10_115_514,
    },
  },
  {
    projectId: MLF_PROJECT_ID,
    question: "What is 2023's adjusted EBITDA?",
    expectedAnswerType: "Single Value",
    expectedAnswer: {
      value: 2_200_274.0,
    },
  },
  {
    projectId: MLF_PROJECT_ID,
    question: "What is 2023's net income?",
    expectedAnswerType: "Single Value",
    expectedAnswer: {
      value: 892_401.0,
    },
  },
  // {
  //   projectId: MLF_PROJECT_ID,
  //   question: "What are the company's growth prospects and opportunities?",
  //   expectedAnswerType: "Text",
  //   expectedAnswer: {
  //     value: null,
  //   },
  // },
  {
    projectId: MLF_PROJECT_ID,
    question:
      "When was the business started? Provide incorporation date if available.",
    expectedAnswerType: "Text",
    cosineSimilarityThreshold: TEXT_ANSWER_OBJECTIVE_THRESHOLD,
    expectedAnswer: {
      value: "1999",
    },
  },
  /**
   * BUSINESS OVERVIEW SECTION
   */
  {
    projectId: MLF_PROJECT_ID,
    question: "Where is the company located?",
    expectedAnswerType: "Text",
    cosineSimilarityThreshold: TEXT_ANSWER_OBJECTIVE_THRESHOLD,
    expectedAnswer: {
      value: "The company is located in the Eastern US",
    },
  },
  {
    projectId: MLF_PROJECT_ID,
    question:
      "What type of incorporation is the business? C-Corp, S-Corp, LLC?",
    expectedAnswerType: "Text",
    cosineSimilarityThreshold: TEXT_ANSWER_OBJECTIVE_THRESHOLD,
    expectedAnswer: {
      value: "The business is an S-Corporation.",
    },
  },
  // {
  //   projectId: MLF_PROJECT_ID,
  //   question: "How many owners are in the company?",
  //   expectedAnswerType: "Text",
  //   cosineSimilarityThreshold: TEXT_ANSWER_OBJECTIVE_THRESHOLD,
  //   expectedAnswer: {
  //     value: "The company has 3 owners.",
  //   },
  // },
  // {
  //   projectId: MLF_PROJECT_ID,
  //   question: "What is the percentage stake of each owner of the company?",
  //   expectedAnswerType: "Multiple Values",
  //   expectedAnswer: {
  //     value: [
  //       { labelIncludes: ["A"], value: 0.4 },
  //       { labelIncludes: ["B"], value: 0.4 },
  //       { labelIncludes: ["C"], value: 0.2 },
  //     ],
  //   },
  // },
  // {
  //   projectId: MLF_PROJECT_ID,
  //   question: "What is the average customer acquisition cost (CAC)?",
  //   expectedAnswerType: "Single Value",
  //   expectedAnswer: {
  //     value: 1_845_874.43,
  //   },
  // },
  // {
  //   projectId: MLF_PROJECT_ID,
  //   question: "What is the average lifetime value (LTV) of a customer?",
  //   expectedAnswerType: "Single Value",
  //   expectedAnswer: {
  //     value: 1_845_874.43,
  //   },
  // },
  /**
   * PRODUCTS AND SERVICES
   */
  {
    projectId: MLF_PROJECT_ID,
    question: "What are the company's products and services?",
    expectedAnswerType: "Text",
    cosineSimilarityThreshold: TEXT_ANSWER_OBJECTIVE_THRESHOLD,
    expectedAnswer: {
      value: `The company offers the following services:
- Consultation & Design
- Upholstery
- Woodshop
- Prep & Foam
- Packing

The company offers the following products:
- Lounge Seating:
  - Modular Lounge Seating
  - Sofas Collection
  - Club Chairs - Armchairs
  - Benches - Ottomans
- Restaurant Seating:
  - Restaurant Booths
  - Wood Restaurant Chairs
  - Metal Restaurant Chairs
  - Wood Bar Stools
  - Metal Bar Stools
  - Outdoor Furniture
  - Restaurant Packages
- Tables:
  - Table Tops
  - Table Bases
  - Restaurant / Bar Sets
  - Communal / Charging Tables
  - Lounge Tables
- Outdoor:
  - Outdoor Table Tops & Bases
  - Outdoor Tables & Chairs
  - Outdoor Lounge Seating`,
    },
  },
  // {
  //   projectId: MLF_PROJECT_ID,
  //   question:
  //     "What are the key features, benefits, and differentiators of these products/services?",
  //   expectedAnswerType: "Text",
  //   expectedAnswer: {
  //     value: null,
  //   },
  // },
  {
    projectId: MLF_PROJECT_ID,
    question: "Who are the company's customers?",
    expectedAnswerType: "Text",
    cosineSimilarityThreshold: TEXT_ANSWER_OBJECTIVE_THRESHOLD,
    expectedAnswer: {
      value:
        "The business' customer base spans across various sectors, including hospitality, offices, and residential developments",
    },
  },
  // {
  //   projectId: MLF_PROJECT_ID,
  //   question: "How many customers in total?",
  //   expectedAnswerType: "Single Value",
  //   expectedAnswer: {
  //     value: null,
  //   },
  // },
  {
    projectId: MLF_PROJECT_ID,
    question: "What sectors are the customers in?",
    expectedAnswerType: "Text",
    cosineSimilarityThreshold: TEXT_ANSWER_OBJECTIVE_THRESHOLD,
    expectedAnswer: {
      value:
        "The business' customer base spans across various sectors, including hospitality, offices, and residential developments",
    },
  },
  // {
  //   projectId: MLF_PROJECT_ID,
  //   question:
  //     "What is the customer concentration of each of the top 5 customers in terms of revenue?",
  //   expectedAnswerType: "Multiple Values",
  //   expectedAnswer: {
  //     value: [
  //       {
  //         labelIncludes: [],
  //         value: 132_000,
  //       },
  //       {
  //         labelIncludes: [],
  //         value: 120_000,
  //       },
  //       {
  //         labelIncludes: [],
  //         value: 111_000,
  //       },
  //       {
  //         labelIncludes: [],
  //         value: 104_000,
  //       },
  //       {
  //         labelIncludes: [],
  //         value: 94_000,
  //       },
  //     ],
  //   },
  // },
  // {
  //   projectId: MLF_PROJECT_ID,
  //   question: "How much revenue comes from the top 5 customers?",
  //   expectedAnswerType: "Single Value",
  //   expectedAnswer: {
  //     value: 7_581_726,
  //   },
  // },
  // {
  //   projectId: MLF_PROJECT_ID,
  //   question:
  //     "What is the customer concentration of each of the top 5 customers as a percent of revenue?",
  //   expectedAnswerType: "Multiple Values",
  //   expectedAnswer: {
  //     value: [
  //       {
  //         labelIncludes: [],
  //         value: 1.8,
  //       },
  //       {
  //         labelIncludes: [],
  //         value: 1.8,
  //       },
  //       {
  //         labelIncludes: [],
  //         value: 1.5,
  //       },
  //       {
  //         labelIncludes: [],
  //         value: 1.4,
  //       },
  //       {
  //         labelIncludes: [],
  //         value: 1.3,
  //       },
  //     ],
  //   },
  // },
  {
    projectId: MLF_PROJECT_ID,
    question: "What percent of revenue comes from the top 5 customers?",
    expectedAnswerType: "Single Value",
    expectedAnswer: {
      value: 7.6,
    },
  },
  /**
   * OPERATIONS
   */

  /**
   * SALES AND MARKETING
   */

  /**
   * FINANCIAL OVERVIEW SECTION
   */
  {
    projectId: MLF_PROJECT_ID,
    question:
      "What is the adjusted EBITDA of the business for the years 2021, 2022 and 2023?",
    expectedAnswerType: "Multiple Values",
    expectedAnswer: {
      value: [
        // { label: "2020", value: $498,160.97  },
        { labelIncludes: ["2021"], value: 895_668.36 },
        { labelIncludes: ["2022"], value: 1_845_874.43 },
        { labelIncludes: ["2023"], value: 2_200_274.0 },
        // {
        //   // Includes 2024 AND either Sept or 09
        //   labelIncludes: ["2024", ["Sept", "09", "9/24", "9/2024"]],
        //   value: 2_130_250.0,
        // },
      ],
    },
  },
  {
    projectId: MLF_PROJECT_ID,
    question: "What is the adjusted EBITDA in 2022?",
    expectedAnswerType: "Single Value",
    expectedAnswer: {
      value: 1_845_874.43,
    },
  },
  {
    projectId: MLF_PROJECT_ID,
    question: "What is the revenue month-by-month from Jan 2021 to 2023?",
    expectedAnswerType: "Multiple Values",
    expectedAnswer: {
      value: [
        { labelIncludes: ["Jan 21"], value: 229521.99 },
        { labelIncludes: ["Feb 21"], value: 363412.87 },
        { labelIncludes: ["Mar 21"], value: 300295.79 },
        { labelIncludes: ["Apr 21"], value: 472881.83 },
        { labelIncludes: ["May 21"], value: 440805.79 },
        { labelIncludes: ["Jun 21"], value: 335858.05 },
        { labelIncludes: ["Jul 21"], value: 532004.34 },
        { labelIncludes: ["Aug 21"], value: 487503.9 },
        { labelIncludes: ["Sep 21"], value: 323559.48 },
        { labelIncludes: ["Oct 21"], value: 545064.64 },
        { labelIncludes: ["Nov 21"], value: 422341.87 },
        { labelIncludes: ["Dec 21"], value: 591928.48 },
        { labelIncludes: ["Jan 22"], value: 432344.74 },
        { labelIncludes: ["Feb 22"], value: 584371.95 },
        { labelIncludes: ["Mar 22"], value: 839034.76 },
        { labelIncludes: ["Apr 22"], value: 609302.42 },
        { labelIncludes: ["May 22"], value: 623373.61 },
        { labelIncludes: ["Jun 22"], value: 627385.18 },
        { labelIncludes: ["Jul 22"], value: 453318.52 },
        { labelIncludes: ["Aug 22"], value: 652293.84 },
        { labelIncludes: ["Sep 22"], value: 650789.18 },
        { labelIncludes: ["Oct 22"], value: 707592.21 },
        { labelIncludes: ["Nov 22"], value: 673609.71 },
        { labelIncludes: ["Dec 22"], value: 728310.17 },
        { labelIncludes: ["Jan 23"], value: 829911.57 },
        { labelIncludes: ["Feb 23"], value: 749428.37 },
        { labelIncludes: ["Mar 23"], value: 997674.77 },
        { labelIncludes: ["Apr 23"], value: 683780.97 },
        { labelIncludes: ["May 23"], value: 1024863.06 },
        { labelIncludes: ["Jun 23"], value: 641277.21 },
        { labelIncludes: ["Jul 23"], value: 800526.56 },
        { labelIncludes: ["Aug 23"], value: 735716.3 },
        { labelIncludes: ["Sep 23"], value: 932109.62 },
        { labelIncludes: ["Oct 23"], value: 661625.9 },
        { labelIncludes: ["Nov 23"], value: 1014383.24 },
        { labelIncludes: ["Dec 23"], value: 1044216.66 },
      ],
    },
  },
  {
    projectId: MLF_PROJECT_ID,
    question:
      "What is the cost of goods sold month-by-month for the years 2021, 2022 and 2023?",
    expectedAnswerType: "Multiple Values",
    expectedAnswer: {
      value: [
        { value: 79041.65, labelIncludes: ["Jan 21"] },
        { value: 134348.62, labelIncludes: ["Feb 21"] },
        { value: 115938.7, labelIncludes: ["Mar 21"] },
        { value: 142560.8, labelIncludes: ["Apr 21"] },
        { value: 149105.57, labelIncludes: ["May 21"] },
        { value: 119121.26, labelIncludes: ["Jun 21"] },
        { value: 158733.62, labelIncludes: ["Jul 21"] },
        { value: 166835.19, labelIncludes: ["Aug 21"] },
        { value: 108801.16, labelIncludes: ["Sep 21"] },
        { value: 169959.74, labelIncludes: ["Oct 21"] },
        { value: 132831.04, labelIncludes: ["Nov 21"] },
        { value: 201504.75, labelIncludes: ["Dec 21"] },
        { value: 86468.95, labelIncludes: ["Jan 22"] },
        { value: 128524.21, labelIncludes: ["Feb 22"] },
        { value: 226539.39, labelIncludes: ["Mar 22"] },
        { value: 152325.61, labelIncludes: ["Apr 22"] },
        { value: 155843.4, labelIncludes: ["May 22"] },
        { value: 156846.3, labelIncludes: ["Jun 22"] },
        { value: 113329.63, labelIncludes: ["Jul 22"] },
        { value: 150027.58, labelIncludes: ["Aug 22"] },
        { value: 162697.3, labelIncludes: ["Sep 22"] },
        { value: 176898.05, labelIncludes: ["Oct 22"] },
        { value: 121249.75, labelIncludes: ["Nov 22"] },
        { value: 152945.14, labelIncludes: ["Dec 22"] },
        { value: 319328.33, labelIncludes: ["Jan 23"] },
        { value: 256880.63, labelIncludes: ["Feb 23"] },
        { value: 358785.88, labelIncludes: ["Mar 23"] },
        { value: 210368.48, labelIncludes: ["Apr 23"] },
        { value: 250767.16, labelIncludes: ["May 23"] },
        { value: 210496.76, labelIncludes: ["Jun 23"] },
        { value: 260290.17, labelIncludes: ["Jul 23"] },
        { value: 230808.86, labelIncludes: ["Aug 23"] },
        { value: 272097.09, labelIncludes: ["Sep 23"] },
        { value: 164859.29, labelIncludes: ["Oct 23"] },
        { value: 235762.43, labelIncludes: ["Nov 23"] },
        { value: 182923.77, labelIncludes: ["Dec 23"] },
      ],
    },
  },
  // {
  //   projectId: MLF_PROJECT_ID,
  //   question:
  //     "What is the operating expense month-by-month for the years 2021, 2022 and 2023?",
  //   expectedAnswerType: "Multiple Values",
  //   expectedAnswer: {
  //     value: null,
  //   },
  // },
  // {
  //   projectId: MLF_PROJECT_ID,
  //   question: "What is the net income month-by-month for the years 2021, 2022 and 2023?",
  //   expectedAnswerType: "Multiple Values",
  //   expectedAnswer: {
  //     value: null,
  //   },
  // },
  // {
  //   projectId: MLF_PROJECT_ID,
  //   question: "What is the cash flow for the years 2021, 2022 and 2023?",
  //   expectedAnswerType: "Multiple Values",
  //   expectedAnswer: {
  //     value: null,
  //   },
  // },
  // {
  //   projectId: MLF_PROJECT_ID,
  //   question: "What are the company's growth projections?",
  //   expectedAnswerType: "Text",
  //   expectedAnswer: {
  //     value: null,
  //   },
  // },
  {
    projectId: MLF_PROJECT_ID,
    question: "What are the company's current assets for 2021, 2022, and 2023?",
    expectedAnswerType: "Multiple Values",
    expectedAnswer: {
      value: [
        { labelIncludes: ["2021"], value: 1_008_452.75 },
        { labelIncludes: ["2022"], value: 1_142_778.04 },
        { labelIncludes: ["2023"], value: 1_758_325.27 },
      ],
    },
  },
  {
    projectId: MLF_PROJECT_ID,
    question: "What are the company's fixed assets for 2021, 2022, and 2023?",
    expectedAnswerType: "Multiple Values",
    expectedAnswer: {
      value: [
        { labelIncludes: ["2021"], value: 441_908.71 },
        { labelIncludes: ["2022"], value: 607_609.06 },
        { labelIncludes: ["2023"], value: 551_974.69 },
      ],
    },
  },
  {
    projectId: MLF_PROJECT_ID,
    question: "What are the company's liabilities for 2021, 2022 and 2023?",
    expectedAnswerType: "Multiple Values",
    expectedAnswer: {
      value: [
        { labelIncludes: ["2021"], value: 207_672.81 },
        { labelIncludes: ["2022"], value: 491_503.03 },
        { labelIncludes: ["2023"], value: 683_677.28 },
      ],
    },
  },
  {
    projectId: MLF_PROJECT_ID,
    question: "What are the company's net assets for 2021, 2022 and 2023?",
    expectedAnswerType: "Multiple Values",
    expectedAnswer: {
      value: [
        { labelIncludes: ["2021"], value: 1_242_688.65 },
        { labelIncludes: ["2022"], value: 1_258_884.07 },
        { labelIncludes: ["2023"], value: 1_066_709.82 },
      ],
    },
  },

  {
    projectId: MLF_PROJECT_ID,
    question: "What is the percentage ownership of each of the owners?",
    expectedAnswerType: "No Answer",
  },

  {
    projectId: MLF_PROJECT_ID,
    question: "How many owners are in the company?",
    expectedAnswerType: "No Answer",
  },

  {
    projectId: MLF_PROJECT_ID,
    question: "What vendors do they use to conduct the business?",
    expectedAnswerType: "No Answer",
  },

  {
    projectId: MLF_PROJECT_ID,
    question:
      "What marketing channels are used (e.g., digital, offline, partnerships)?",
    expectedAnswerType: "No Answer",
  },

  {
    projectId: MLF_PROJECT_ID,
    question: "How has customer demand evolved over time?",
    expectedAnswerType: "Text",
    cosineSimilarityThreshold: TEXT_ANSWER_OBJECTIVE_THRESHOLD,
    expectedAnswer: {
      value: `The customer demand has increased over time`,
    },
  },
];

type EvaluationResult = {
  hasAnswer: boolean;
  typeMatch: boolean;
  answerQuality: number;
};

async function evaluateTextOrSingleValueAnswer(
  evalConfig: TextEval | SingleValueEval,
  answer: Answer,
): Promise<EvaluationResult> {
  if (!(answer.answerType === "Text" || answer.answerType === "Single Value")) {
    return {
      hasAnswer: true,
      typeMatch: false,
      answerQuality: 0,
    };
  }

  const evalConfigAnswerString =
    evalConfig.expectedAnswerType === "Text"
      ? evalConfig.expectedAnswer.value
      : `${evalConfig.question} ${evalConfig.expectedAnswer.value}`;

  const [answerEmbedding, expectedAnswerEmbedding] = await getTextEmbeddings([
    answer.answerAsASentence,
    evalConfigAnswerString,
  ]);

  if (answerEmbedding == null || expectedAnswerEmbedding == null) {
    throw new Error("Got no embedding");
  }

  const cosineSimilarity =
    1 - cosineDistance(answerEmbedding, expectedAnswerEmbedding);
  const answerQuality =
    evalConfig.expectedAnswerType === "Text"
      ? cosineSimilarity > evalConfig.cosineSimilarityThreshold
        ? 1
        : cosineSimilarity
      : cosineSimilarity;

  return {
    hasAnswer: true,
    typeMatch: true,
    answerQuality,
  };
}

const isWithinPercentageTolerance = (
  a: number,
  b: number,
  tolerance: number,
): boolean => {
  // Handle edge cases
  if (a === 0 && b === 0) {
    return true; // Both are zero, so they're within any tolerance
  } else if (a === 0 || b === 0) {
    // If exactly one is zero, check if the non-zero number is within "tolerance * the non-zero number"
    return Math.abs(a - b) <= tolerance * Math.abs(a + b);
  }

  // Use the larger of the two absolute values for relative comparison
  const maxVal = Math.max(Math.abs(a), Math.abs(b));
  const difference = Math.abs(a - b);

  return difference <= tolerance * maxVal;
};

async function attemptToExtractNumericalValueFromAnswerAsSentence(
  answer: Answer,
  evalConfig: Eval,
) {
  const numericalValueSchema = z.object({
    hasNumericalValue: z.boolean(),
    numericalValue: z.number().optional(),
  });
  const result = await chatCompletionStructured(
    {
      name: "eval",
      zod: {
        schema: numericalValueSchema,
        name: "extractedValueSchema",
      },
      attribution: DUMMY_ATTRIBUTION,
    },
    {
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: `
Extract the numerical value from the answer of this question. If there is no numerical value present output hasNumericalValue = false and do not output a numerical value.

QUESTION:
${answer.rephrasedQuestion ?? evalConfig.question}

ANSWER:
${answer.answerAsASentence}
`,
        },
      ],
    },
    undefined,
    { __HACKY_DISABLE_AI_CALL_LOGGING: true },
  );

  return result.numericalValue;
}

async function attemptToConvertAnswerAsASentenceToSingleValueAnswer(
  answer: Answer,
  evalConfig: Eval,
): Promise<Answer | null> {
  const extractedValue =
    await attemptToExtractNumericalValueFromAnswerAsSentence(
      answer,
      evalConfig,
    );
  if (extractedValue == null) {
    return null;
  }

  const singleValueAnswer: SingleValueAnswer = {
    type: "Single Value",
    answer: extractedValue,
  };

  return {
    ...answer,
    answerType: "Single Value",
    answer: singleValueAnswer,
  };
}

async function evaluateSingleValueAnswer(
  evalConfig: SingleValueEval,
  _answer: Answer,
): Promise<EvaluationResult> {
  let answer = _answer;
  if (answer.answer.type === "Text") {
    const singleValueAnswer =
      await attemptToConvertAnswerAsASentenceToSingleValueAnswer(
        answer,
        evalConfig,
      );
    if (singleValueAnswer != null) {
      answer = singleValueAnswer;
    }
  }
  if (answer.answer.type !== "Single Value") {
    return {
      hasAnswer: true,
      typeMatch: false,
      answerQuality: 0,
    };
  }

  const aiAnswerValue = answer.answer.answer;
  if (typeof aiAnswerValue !== "number") {
    return {
      hasAnswer: true,
      typeMatch: true,
      answerQuality: 0,
    };
  }

  const isAnswerCloseEnough = isWithinPercentageTolerance(
    aiAnswerValue,
    evalConfig.expectedAnswer.value,
    0.01,
  );
  return {
    hasAnswer: true,
    typeMatch: true,
    answerQuality: Number(isAnswerCloseEnough),
  };
}

async function evaluateMultipleValuesAnswer(
  evalConfig: MultipleValuesEval,
  answer: Answer,
): Promise<EvaluationResult> {
  if (answer.answer.type !== "Multiple Values") {
    return {
      hasAnswer: true,
      typeMatch: false,
      answerQuality: 0,
    };
  }

  const matched = [];
  for (const expected of evalConfig.expectedAnswer.value) {
    const matchingAnswer = answer.answer.answer.find((actual) => {
      return expected.labelIncludes.every((labelSubstring) => {
        if (typeof labelSubstring === "string") {
          return actual.label
            .toLowerCase()
            .includes(labelSubstring.toLowerCase());
        }
        return labelSubstring.some((substring) =>
          actual.label.toLowerCase().includes(substring.toLowerCase()),
        );
      });
    });
    matched.push({
      expected,
      actual: matchingAnswer,
    });
  }

  let answerQuality = 0;
  for (const { expected, actual } of matched) {
    if (actual == null) {
      continue;
    }
    if (typeof actual.value !== "number") {
      continue;
    }
    const isWithinTolerance = isWithinPercentageTolerance(
      expected.value,
      actual.value,
      0.01,
    );
    answerQuality += (1.0 * Number(isWithinTolerance)) / matched.length;
  }

  return {
    hasAnswer: true,
    typeMatch: true,
    answerQuality: answerQuality,
  };
}

async function evaluateNoAnswer(
  evalConfig: NoAnswerEval,
  answer: Answer | null,
): Promise<EvaluationResult> {
  if (answer == null) {
    return {
      hasAnswer: true,
      typeMatch: true,
      answerQuality: 1,
    };
  }
  return {
    hasAnswer: true,
    typeMatch: false,
    answerQuality: 0,
  };
}

function evaluateAnswer(evalConfig: Eval, answer: Answer | null) {
  if (evalConfig.expectedAnswerType === "No Answer") {
    return evaluateNoAnswer(evalConfig, answer);
  }
  if (answer == null) {
    return {
      hasAnswer: true,
      typeMatch: false,
      answerQuality: 0,
    };
  }
  if (evalConfig.expectedAnswerType === "Multiple Values") {
    return evaluateMultipleValuesAnswer(evalConfig, answer);
  } else if (evalConfig.expectedAnswerType === "Single Value") {
    return evaluateSingleValueAnswer(evalConfig, answer);
  } else {
    return evaluateTextOrSingleValueAnswer(evalConfig, answer);
  }
}

async function getAnswer(evalConfig: Eval) {
  const project = await prisma.project.findUniqueOrThrow({
    where: { id: evalConfig.projectId },
  });
  const chainOfThoughtUUID = v4();
  try {
    const answer = await answerDataroomQuestionEndpoint(
      prisma,
      { project, user: DUMMY_USER, chainOfThoughtUUID },
      evalConfig.question,
      { numAnswers: 4 },
    );
    return { answer, chainOfThoughtUUID };
  } catch (error) {
    console.error("Got an error while evaluating dataroom question", error);
    return { answer: null, chainOfThoughtUUID };
  }
}

export default async function main() {
  console.log("Running eval-answer-engine");
  const { questionIdxs } = await argv;
  console.log({ questionIdxs });
  const idxsToRun = ArrayUtil.sortAscending(
    questionIdxs ?? Array.from(EVALS.keys()),
  );

  const results = [];
  for (const index of idxsToRun) {
    const evalConfig = EVALS[index];
    if (evalConfig == null) {
      continue;
    }
    console.log("=".repeat(50));
    console.log("=".repeat(50));
    console.log();
    console.log(`EVAL CONFIG ${index}:`);
    deeplog(evalConfig);
    const { answer: actualAnswer, chainOfThoughtUUID } =
      await getAnswer(evalConfig);
    const result = await evaluateAnswer(evalConfig, actualAnswer);
    results.push({ ...result, index, evalConfig, chainOfThoughtUUID });
    console.log();
    console.log("ANSWER:");
    const { source, ...rest } = actualAnswer ?? {};
    deeplog({
      ...rest,
      ...(source ?? {}),
    });
    console.log();
    console.log("EVALUATION RESULT:");
    console.log(result);
    console.log();
    console.log("CHAIN OF THOUGHT UUID:");
    console.log(chainOfThoughtUUID);
    console.log("=".repeat(50));
    console.log("=".repeat(50));
  }

  const perQuestionMarkdown = convertToPaddedMarkdownTable([
    ["#", "Question", "Has Answer", "Type Match", "Score", "COT UUID"],
    ...results.map((r) => [
      r.index,
      r.evalConfig.question,
      r.hasAnswer,
      r.typeMatch,
      r.answerQuality.toFixed(2),
      r.chainOfThoughtUUID,
    ]),
  ]);
  console.log();
  console.log(perQuestionMarkdown);
  console.log();

  const evaluationScore = ArrayUtil.sum(results.map((r) => r.answerQuality));
  const highestScore = results.length;
  const evalPercent = (evaluationScore / highestScore) * 100;

  const hasAnswerScore = results.filter((r) => r.hasAnswer).length;
  const hasAnswerPercent = (hasAnswerScore / highestScore) * 100;

  const typeMatchScore = results.filter((r) => r.typeMatch).length;
  const typeMatchPercent = (typeMatchScore / highestScore) * 100;

  const resultSummaryMarkdown = convertToPaddedMarkdownTable([
    ["Metric", "Score Percent", "Score Fraction"],
    [
      "Evaluation score",
      `${evalPercent.toFixed(1)}%`,
      `${evaluationScore.toFixed(1)} / ${highestScore}`,
    ],
    [
      "Has answer score",
      `${hasAnswerPercent.toFixed(1)}%`,
      `${hasAnswerScore} / ${highestScore}`,
    ],
    [
      "Type match score",
      `${typeMatchPercent.toFixed(1)}%`,
      `${typeMatchScore} / ${highestScore}`,
    ],
  ]);

  console.log();
  console.log(
    "\n    ______            __   ____                  ____      \n   / ____/   ______ _/ /  / __ \\___  _______  __/ / /______\n  / __/ | | / / __ `/ /  / /_/ / _ \\/ ___/ / / / / __/ ___/\n / /___ | |/ / /_/ / /  / _, _/  __(__  ) /_/ / / /_(__  ) \n/_____/ |___/\\__,_/_/  /_/ |_|\\___/____/\\__,_/_/\\__/____/  \n",
  );
  console.log();
  console.log();
  console.log(resultSummaryMarkdown);
  console.log();
}
