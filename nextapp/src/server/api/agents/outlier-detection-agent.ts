import { z } from "zod";
import {
  type AICallAttribution,
  chatCompletionStructured,
} from "~/server/api/ai-calls/ai-call-utils";
import type { QnAPair } from "~/server/api/types/ai-qa.types";

const OutlierDetectionSchema = z.object({
  reasoning: z.string(),
  outliers: z.string(),
  isOutlierDetected: z.boolean(),
});

export default async function outlierDetect(
  attribution: AICallAttribution,
  answers: QnAPair[],
) {
  let dataInput = "";
  answers
    .filter((answer) =>
      ["Single Value", "Multiple Values"].includes(answer.answer.answerType),
    )
    .map((answer, index) => {
      dataInput =
        dataInput +
        `${index + 1}.
* Question: ${answer.question}
* Answer: ${JSON.stringify(answer.answer.answer.answer)}
* Unit of Measurement: ${answer.answer.evaluator === "no-ai" ? "" : answer.answer.aiAnswer.unitOfMeasurement}\n\n`;
    });

  const totalQuestions = answers.length;
  if (totalQuestions === 0) {
    return null;
  }

  const systemPrompt = `
  You are an experienced data analyst at an investment bank, preparing a Confidential Information Memorandum (CIM) for an M&A deal. You have been given ${totalQuestions} question–answer pairs related to the company’s financials.
  
  ## Your task is to:
    * Analyze all question–answer pairs in detail.
    * Identify any numbers or data points that appear extraordinary, abnormal, or significantly noteworthy—these could be unusually large, unexpectedly small, or show a sudden spike/dip compared to other data points.
    * Compare data horizontally (within the same question) and vertically (across different questions) to spot any standout figures or trends.
    * Explain in detail which data points you find exceptional and why you believe they are worth highlighting in the CIM. Provide clear reasoning for each abnormal value, including how it might impact the overall financial picture or the deal’s attractiveness.
    * 
  ## When you provide your analysis, please:
    * List and describe each outstanding or irregular data point.
    * Explain the context of why it stands out (e.g., a sudden month-over-month increase, a significant deviation from an average, an unexpectedly large expense, etc.).
    * Highlight potential implications or significance of these anomalies for the CIM (e.g., risk factors, unique opportunities, further investigation needed, etc.).
    * Please be thorough and clear in your explanation.
    * If there are no noteworthy data points, output empty string. 
    * Do not add introductory or conclusory summaries. Only output the analysis.
    
  ## Output Format:
    * reasoning: The reasons why you think certain data points are outstanding or irregular
    * outliers: State all the outliers in detail in a paragraph 
    * isOutlierDetected: True if you found outliers in the data. False if you did not find any outliers in the data provided.
    
  ## Example: 
  #### Input question-answer pairs
    1. Question: What is the total revenue in the company from January to April of 2024?
      Answer: [2000, 4000, 8000, 3000]
      Unit of Measurement: USD
  
    2. Question: What is the total profit in the company from January to April 2024?
      Answer: [1000, 700, 1200, 2000]
      Unit of Measurement: USD

  #### Example Analysis (Output)
  March’s revenue ($8,000) is more than double that of January ($2,000) and significantly higher than February ($4,000) and April ($3,000). However, the profit in March is just $1,200, suggesting that expenses were unusually high despite strong revenue.
  February also stands out because the profit is only $700—lower than January ($1,000) and April ($2,000)—even though the revenue in February ($4,000) is higher than both January ($2,000) and April ($3,000). This further indicates significantly increased expenses or some other cost driver in February.
  `.trim();

  const userPrompt = `## Input Question-Answer Pairs:
  ${dataInput}

  ## Output:`.trim();

  const dataPresentationResponse = await chatCompletionStructured(
    {
      name: "detectOutlier",
      zod: {
        schema: OutlierDetectionSchema,
        name: "OutlierDetectionSchema",
      },
      attribution,
    },
    {
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "assistant",
          content:
            "Sure, give me the input data and I will find all the outliers and outstanding data points for you.",
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
      temperature: 0,
    },
  );
  return dataPresentationResponse;
}
