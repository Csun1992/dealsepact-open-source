import { type User } from "@prisma/client";
import { v4 } from "uuid";
import ArrayUtil, { zip } from "~/lib/utils/array-util";
import { deeplog } from "~/lib/utils/utils";
import { convertToPaddedMarkdownTable } from "~/lib/utils/workbook";
import { findMissingQuestions_INTERNAL } from "~/server/api/agents/agent-utils/writer-agent-utils";
import { type AICallAttribution } from "~/server/api/ai-calls/ai-call-utils";
import {
  cosineDistance,
  getTextEmbeddings,
} from "~/server/api/ai-calls/ai-embedding-utils";
import deepEqual from "fast-deep-equal";

type Eval = {
  narrative: string;
  answeredQuestions: string[];
  expectedQuestionsToAdd: string[];
  expectedQuestionIdxsToRemove: number[];
};

const EVALS: Eval[] = [
  {
    narrative: "Burgers",
    answeredQuestions: [
      "Who are the company's customers?",
      "How many customers in total?",
      "What are the key features, benefits, and differentiators of these products/services?",
      "What is the customer concentration in terms of revenue?",
      "What are the company's products and services?",
      "What sectors are the customers in?",
    ],
    expectedQuestionsToAdd: [],
    expectedQuestionIdxsToRemove: [],
  },
  {
    narrative: "why should I buy this business",
    answeredQuestions: [
      "Where is the company headquartered, and are there additional locations?",
      "What type of incorporation is it? C-Corp, S-Corp, LLC?",
      "Does the company own the real estate or lease the headquarters?",
      "If you own the real estate, how much is the value of the real estate?",
      "How many owners are in the company?",
      "What is the percentage ownership of each of the owners?",
      "What function(s) does the owner currently perform that will need to be replaced by the buyer?",
      "Who are the key executive leaders?",
      "What is the reason for sale?",
      "Which date did the business begin?",
      "What is the legal name of the company?",
      "Which state did the incorporation happen?",
      "What is the background of the company? What prompted you to start the company?",
    ],
    expectedQuestionsToAdd: ["Why should a buyer buy the business?"],
    expectedQuestionIdxsToRemove: [],
  },
  {
    narrative: `why should I buy this business

do not mention that the business is an s corp`,
    answeredQuestions: [
      "Where is the company headquartered, and are there additional locations?",
      "What type of incorporation is it? C-Corp, S-Corp, LLC?",
      "Does the company own the real estate or lease the headquarters?",
      "If you own the real estate, how much is the value of the real estate?",
      "How many owners are in the company?",
      "What is the percentage ownership of each of the owners?",
      "What function(s) does the owner currently perform that will need to be replaced by the buyer?",
      "Who are the key executive leaders?",
      "What is the reason for sale?",
      "Which date did the business begin?",
      "What is the legal name of the company?",
      "Which state did the incorporation happen?",
      "What is the background of the company? What prompted you to start the company?",
    ],
    expectedQuestionsToAdd: ["Why should a buyer buy the business?"],
    expectedQuestionIdxsToRemove: [1],
  },
  {
    narrative:
      "emphasize that the company does not need to invest in marketing and still has strong revenue",
    answeredQuestions: [
      "How does the company retain customers and encourage loyalty?",
      "What is the current sales process or strategy?",
      "What is the customer acquisition cost (CAC) and lifetime value (LTV)?",
      "What marketing channels are used (e.g., digital, offline, partnerships)?",
      "Are there notable brand partnerships or endorsements?",
    ],
    expectedQuestionsToAdd: [
      "How much money did the company invest in marketing in 2024?",
      "What was the company's revenue in 2024?",
    ],
    expectedQuestionIdxsToRemove: [],
  },
  {
    narrative:
      "Family owned business operated by two sons who receive $200K per year plus tips and bonuses. One son is the GM and the other son is the prep/sous chef. Their positions can be  replaced with a Gm at market rate wages and a replace the other son wit h a cook.",
    answeredQuestions: [
      "What is the adjusted EBITDA of the business in 2023?",
      "What is the adjusted EBITDA of the business in 2022?",
      "What is the monthly revenue in 2023?",
      "What is the adjusted EBITDA of the business in 2024?",
      "What is the monthly revenue in 2024?",
      "What is the monthly revenue in 2022?",
      "What is the monthly cost of goods sold (COGS) in 2024?",
      "What is the monthly cost of goods sold (COGS) in 2023?",
      "What is the monthly operating expense in 2023?",
      "What is the monthly cost of goods sold (COGS) in 2022?",
      "What is the monthly operating expense in 2022?",
      "What are the company's current assets?",
      "What is the monthly operating expense in 2024?",
      "What is the monthly cash flow in 2022?",
      "What is the monthly cash flow in 2024?",
      "What are the company’s fixed assets?",
      "What is the monthly net income in 2024?",
      "What is the monthly cash flow in 2023?",
      "What are the company’s liabilities?",
      "What are the company’s net assets?",
      "What is the monthly net income in 2022?",
      "What is the monthly net income in 2023?",
      "What are the company's revenue growth projections?",
    ],
    expectedQuestionsToAdd: [],
    expectedQuestionIdxsToRemove: [],
  },
  {
    narrative:
      "Nuttys is a very popular and profitable iconic neighborhood burger old school burger joint",
    answeredQuestions: [
      "Who are the key executive leaders?",
      "What is the background of the company? What prompted you to start the company?",
      "What type of incorporation is it? C-Corp, S-Corp, LLC?",
      "Does the company own the real estate or lease the headquarters?",
      "What function(s) does the owner currently perform that will need to be replaced by the buyer?",
      "If you own the real estate, how much is the value of the real estate?",
      "What is the reason for sale?",
      "Which state did the incorporation happen?",
      "Which date did the business begin?",
      "Where is the company headquartered, and are there additional locations?",
      "How many owners are in the company?",
      "What is the percentage ownership of each of the owners?",
      "What is the legal name of the company?",
    ],
    expectedQuestionsToAdd: [],
    expectedQuestionIdxsToRemove: [],
  },
  {
    narrative: "",
    answeredQuestions: [],
    expectedQuestionsToAdd: [],
    expectedQuestionIdxsToRemove: [],
  },
  {
    narrative: "Nuttys",
    answeredQuestions: [
      "Are there notable brand partnerships or endorsements?",
      "What is the current sales process or strategy?",
      "What marketing channels are used (e.g., digital, offline, partnerships)?",
      "How does the company retain customers and encourage loyalty?",
      "What is the customer acquisition cost (CAC) and lifetime value (LTV)?",
    ],
    expectedQuestionsToAdd: [],
    expectedQuestionIdxsToRemove: [],
  },
  {
    narrative: "Nuttys",
    answeredQuestions: [
      "Who are the key executive leaders?",
      "What is the background of the company? What prompted you to start the company?",
      "What type of incorporation is it? C-Corp, S-Corp, LLC?",
      "Does the company own the real estate or lease the headquarters?",
      "What function(s) does the owner currently perform that will need to be replaced by the buyer?",
      "If you own the real estate, how much is the value of the real estate?",
      "What is the reason for sale?",
      "Which state did the incorporation happen?",
      "Which date did the business begin?",
      "Where is the company headquartered, and are there additional locations?",
      "How many owners are in the company?",
      "What is the percentage ownership of each of the owners?",
      "What is the legal name of the company?",
    ],
    expectedQuestionsToAdd: [],
    expectedQuestionIdxsToRemove: [],
  },
  {
    narrative: "Nuttys",
    answeredQuestions: [
      "What is the company's mission and vision?",
      "What is revenue in 2024?",
      "What is net income in 2024?",
      "What are the company's growth prospects and opportunities?",
      "What are the key highlights of the company?",
      "What is adjusted EBITDA in 2024?",
    ],
    expectedQuestionsToAdd: [],
    expectedQuestionIdxsToRemove: [],
  },
];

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

async function evaluateOutput(
  evalConfig: Eval,
  output: {
    questionsToAdd: string[];
    questionIdxsToRemove: number[];
  },
) {
  const numberOfQuestionsToAddMatch =
    output.questionsToAdd.length === evalConfig.expectedQuestionsToAdd.length;
  const numberOfQuestionsToRemoveMatch =
    output.questionIdxsToRemove.length ===
    evalConfig.expectedQuestionIdxsToRemove.length;

  const questionsToAddEmbeddings = await getTextEmbeddings(
    output.questionsToAdd,
  );
  const expectedQuestionsToAddEmbeddings = await getTextEmbeddings(
    evalConfig.expectedQuestionsToAdd,
  );

  const outputQuestionsToAddWithEmbeddings = zip(
    output.questionsToAdd,
    questionsToAddEmbeddings,
  ).map(([text, embedding]) => ({ text, embedding }));
  const expectedQuestionsToAddWithEmbeddings = zip(
    evalConfig.expectedQuestionsToAdd,
    expectedQuestionsToAddEmbeddings,
  ).map(([text, embedding]) => ({ text, embedding }));

  let allMatches = expectedQuestionsToAddWithEmbeddings
    .map((expected, expectedIndex) => {
      const matchesForThisQuestion = outputQuestionsToAddWithEmbeddings.map(
        (output, outputIndex) => {
          const distance = cosineDistance(expected.embedding, output.embedding);
          return {
            expected: { ...expected, index: expectedIndex },
            actual: { ...output, index: outputIndex },
            distance,
          };
        },
      );

      return matchesForThisQuestion;
    })
    .flat();

  const matches = [];
  while (allMatches.length > 0) {
    const bestMatch = ArrayUtil.minBy(allMatches, (match) => match.distance);
    if (bestMatch == null) {
      break;
    }
    allMatches = allMatches.filter(
      ({ expected, actual }) =>
        expected.index !== bestMatch.expected.index &&
        actual.index !== bestMatch.actual.index,
    );
    matches.push(bestMatch);
  }

  const NUM_EXTRA_QUESTIONS_TO_CONSIDER_COMPLETE_FAILURE = 3;
  const numExtraQuestions = Math.max(
    0,
    Math.min(
      NUM_EXTRA_QUESTIONS_TO_CONSIDER_COMPLETE_FAILURE,
      output.questionsToAdd.length - evalConfig.expectedQuestionsToAdd.length,
    ),
  );
  const extraQuestionsPenalty = Math.min(
    numExtraQuestions / NUM_EXTRA_QUESTIONS_TO_CONSIDER_COMPLETE_FAILURE,
    1,
  );

  let addQuestionScore;
  if (evalConfig.expectedQuestionsToAdd.length === 0) {
    addQuestionScore =
      output.questionsToAdd.length === 0 ? 1 : 1 - extraQuestionsPenalty;
  } else {
    addQuestionScore =
      matches.filter(({ actual, expected, distance }, idx) => {
        console.log(`MATCH ${idx}:`);
        console.log("  EXPECTED:", expected.text);
        console.log("  ACTUAL:  ", actual.text);
        console.log("  DISTANCE:", distance.toFixed(3));
        const QUESTION_DISTANCE_UPPER_BOUND_THRESHOLD = 0.25;
        return (
          actual != null && distance < QUESTION_DISTANCE_UPPER_BOUND_THRESHOLD
        );
      }).length / evalConfig.expectedQuestionsToAdd.length;
    addQuestionScore = Math.max(addQuestionScore - extraQuestionsPenalty, 0);
  }

  const removeQuestionScore = deepEqual(
    ArrayUtil.sortAscending(evalConfig.expectedQuestionIdxsToRemove),
    ArrayUtil.sortAscending(output.questionIdxsToRemove),
  )
    ? 1
    : 0;

  return {
    numberOfQuestionsToAddMatch,
    numberOfQuestionsToRemoveMatch,
    addQuestionScore,
    removeQuestionScore,
    score: (addQuestionScore + removeQuestionScore) / 2,
  };
}

export default async function main() {
  console.log("Running eval-narrative-explicit-requests");

  const results = [];
  for (const [index, evalConfig] of EVALS.entries()) {
    console.log("=".repeat(50));
    console.log("=".repeat(50));
    console.log();
    console.log(`EVAL CONFIG ${index}:`);
    deeplog(evalConfig);
    const attribution = {
      ...DUMMY_ATTRIBUTION,
      chainOfThoughtUUID: v4(),
    };
    const output = await findMissingQuestions_INTERNAL(
      attribution,
      evalConfig.narrative,
      evalConfig.answeredQuestions,
    );
    console.log();
    console.log("OUTPUT:");
    deeplog({
      output,
    });
    const result = await evaluateOutput(evalConfig, output);
    results.push({
      index,
      evalConfig,
      output,
      result,
      chainOfThoughtUUID: attribution.chainOfThoughtUUID,
    });
    console.log();
    console.log("EVALUATION RESULT:");
    console.log(result);
    console.log();
    console.log("CHAIN OF THOUGHT UUID:");
    console.log(attribution.chainOfThoughtUUID);
    console.log("=".repeat(50));
    console.log("=".repeat(50));
  }

  const perQuestionMarkdown = convertToPaddedMarkdownTable([
    ["#", "Add Question Score", "Remove Question Score", "Score", "COT UUID"],
    ...results.map((r) => [
      r.index,
      r.result.addQuestionScore.toFixed(2),
      r.result.removeQuestionScore.toFixed(2),
      r.result.score.toFixed(2),
      r.chainOfThoughtUUID,
    ]),
  ]);
  console.log();
  console.log(perQuestionMarkdown);
  console.log();

  const evaluationScore = ArrayUtil.sum(results.map((r) => r.result.score));
  const highestScore = results.length;
  const evalPercent = (evaluationScore / highestScore) * 100;

  const addQuestionScore = ArrayUtil.sum(
    results.map((r) => r.result.addQuestionScore),
  );
  const addQuestionPercent = (addQuestionScore / highestScore) * 100;

  const removeQuestionScore = ArrayUtil.sum(
    results.map((r) => r.result.removeQuestionScore),
  );
  const removeQuestionPercent = (removeQuestionScore / highestScore) * 100;

  const resultSummaryMarkdown = convertToPaddedMarkdownTable([
    ["Metric", "Score Percent", "Score Fraction"],
    [
      "Evaluation Score",
      `${evalPercent.toFixed(1)}%`,
      `${evaluationScore.toFixed(1)} / ${highestScore}`,
    ],
    [
      "Add Question",
      `${addQuestionPercent.toFixed(1)}%`,
      `${addQuestionScore.toFixed(1)} / ${highestScore}`,
    ],
    [
      "Remove Question",
      `${removeQuestionPercent.toFixed(1)}%`,
      `${removeQuestionScore.toFixed(1)} / ${highestScore}`,
    ],
  ]);

  console.log();
  console.log(
    "\n    ______            __   ____                  ____      \n   / ____/   ______ _/ /  / __ \\___  _______  __/ / /______\n  / __/ | | / / __ `/ /  / /_/ / _ \\/ ___/ / / / / __/ ___/\n / /___ | |/ / /_/ / /  / _, _/  __(__  ) /_/ / / /_(__  ) \n/_____/ |___/\\__,_/_/  /_/ |_|\\___/____/\\__,_/_/\\__/____/  \n",
  );
  console.log();
  console.log(resultSummaryMarkdown);
  console.log();
}
