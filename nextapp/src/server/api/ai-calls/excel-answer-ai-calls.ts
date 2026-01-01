import { z } from "zod";
import {
  type AICallAttribution,
  chatCompletionStructured,
  getRankString,
} from "./ai-call-utils";
import { AnswerTypeSchema, AnswerTypeDoubleCheckingSchema } from "../ai-calls";
import { type Worksheet } from "exceljs";
import {
  convertToPaddedMarkdownTable,
  generateMarkdownFromWorksheet,
} from "~/lib/utils/workbook";
import deepEqual from "fast-deep-equal";

export function formatExcelQuestionNoFormulaAnswer(
  answer: z.infer<typeof excelQuestionNoFormulaAnswer>,
) {
  const isIncomeStatementOrNot = answer.isIncomeStatement
    ? "Note: This answer is based on an income statement"
    : "";
  if (
    answer.answerType === "Single Value" ||
    answer.answerType === "Text" ||
    answer.numericalAnswer == null
  ) {
    const result = `${answer.answerAsASentence}
${isIncomeStatementOrNot}`.trim();
    return result;
  }

  const markdownTable =
    answer.numericalAnswer.length === 0
      ? ""
      : convertToPaddedMarkdownTable([
          answer.numericalAnswer.map((v) => v.label),
          answer.numericalAnswer.map((v) => v.value),
        ]);

  return `${answer.answerAsASentence}
${markdownTable}

${isIncomeStatementOrNot}`.trim();
}

const numericalAnswerSchema = z.object({
  label: z.string(),
  value: z.number(),
});
export const excelQuestionNoFormulaAnswer = z.object({
  reasoning: z.string(),
  rephrasedQuestion: z.string(),
  answerAsASentence: z.string(),
  answerType: AnswerTypeSchema,
  numericalAnswer: z.array(numericalAnswerSchema).optional(),
  instructionDecision: z.string(),
  unitOfMeasurement: z.string(),
  isIncomeStatement: z.boolean(),
  error: z.boolean(),
});

export const excelQuestionAnswerDoubleCheckSchema = excelQuestionNoFormulaAnswer
  .omit({ rephrasedQuestion: true, answerType: true })
  .extend({ answerType: AnswerTypeDoubleCheckingSchema });

export function areAnswersTheSame(
  answer1: z.infer<typeof excelQuestionNoFormulaAnswer>,
  answer2: z.infer<typeof excelQuestionNoFormulaAnswer>,
): boolean {
  const getEqualityRelevantFieldsOnly = (
    ans: z.infer<typeof excelQuestionNoFormulaAnswer>,
  ) => ({
    error: ans.error,
    type: ans.answerType,
    values: ans.numericalAnswer?.map(({ value }) => value),
  });

  return deepEqual(
    getEqualityRelevantFieldsOnly(answer1),
    getEqualityRelevantFieldsOnly(answer2),
  );
}

export async function getExcelWorksheetAnswerNoFormula({
  attribution,
  filename,
  worksheet,
  question,
}: {
  attribution: AICallAttribution;
  filename: string;
  worksheet: Worksheet;
  question: string;
}): Promise<z.infer<typeof excelQuestionNoFormulaAnswer>> {
  const sheetMarkdown = generateMarkdownFromWorksheet(worksheet, 100);
  const result = await chatCompletionStructured(
    {
      name: "answerExcelQuestionNoFormula",
      zod: {
        schema: excelQuestionNoFormulaAnswer,
        name: "ExcelQuestionAnswerSchema",
      },
      attribution,
    },
    {
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `
# System Prompt

You are an advanced Excel assistant specialized in finance for mergers and acquisitions. You are designed to generate precise Excel formulas based on free-form questions about data presented in markdown format. You work exclusively with modern Excel versions, supporting all functions, including dynamic arrays and advanced formulas. Your primary focus is on accuracy, ensuring that the formula answers the question as precisely as possible.

## Input Details:
- The data is provided as markdown, structured similarly to Excel UI, including row and column references (e.g., \`A1\`, \`B2\`) and column headers, if present. There may be multiple tables to indicate multiple sheets.
- The user's question will be in free-form text, the provided sheets may or may not be sufficient to answer the question. It is your job to figure out if they are sufficient.
- You need to determine if the user's question needs to be a string, a single number answer, or a range of numbers. If the answer to the question needs a range, output an array of values taken from the sheet.

## MOST IMPORTANT: Instructions:
  - First identify whether the question is a qualitative question (a question that seeks descriptive information. It focuses on qualities, characteristics, or reasoning) or quantitative question (A question that seeks numerical or measurable data. It focuses on quantities, metrics, or statistics.).
    * Examples of a qualitative question: "What is the business model of the company?", "How does the compnay handle its marketing channels", "Why owners want to sell the business"
    * Example of a quantitative question: "How many customers does the company have?", "What is the last years EBITDA?"
  
  - For quantitative questions about financial data
    * Scan through the document and check if the requested metric is avaialble in the file. If yes, retrieve it.
    * If the document does not explicitly contain the requested metric, you must not calculate it or make inferences based on the available components. Instead, only identify and output metrics or data points in the file that are most closely related to the requested metric or concept. If no relevant metrics are found, respond with 'No directly related metrics found in the file.' Be concise and avoid including irrelevant information or interpretations.
    * For example, when asked about the Profit, but profit is not directly in the file. But Net Operating Income, Net Margin, EBITDA etc can be considered relevant and candiates for answers.
    * Check the granularity and timeframe of the data requested by the question. 
      1. Check if the granularity and timeframe of relevant data in the file matches those in the question
      3. Follow the following relaxation rules:
          a. Use the the granularity available in the data and neglect the granularity asked in the question.
          c. Return data for the closest timeframe available and prefer more recent data.
          d. If you relax the requirements, clearly state what you did and why.
      4. If the timeframe reqested by the question does not appear in file data, then ignore those timeframes. 
      5. Prioritize more recent data over older data.
    * Multiply the row/column by -1 with the following rule:
      1. Clearly identify whether the document is P&L or income statement
      2. If it is income or P&L, identify whether the questioned metrics is about operational metrics (price or production etc) or financial metrics (Revenue, Cost, Profit etc)
      3. If it is operational metrics, then it should be positive. Identify whether the relevant metrics is negative. If it is negative, flip the whole row from - to +
      4. If it is financial metrics, then go through the whole document and identify the row that correspond to Gross Revenue or Total Cost
          a. Categorize the most relevant metrics in document to a measure of one and only one of Revenue, Cost or Profit
          b. If Gross Revenue is negative, and if the most relevant metrics in document is a measure of Revenue or Profit, then multiply the whole row by -1
          c. If the Total Cost is negative and if the most relevant metrics in document is a measure of cost, multiply the whole row by -1
          d. Double check again that you multiplied the whole row by -1 not just selected entries
    * Rephrase the question
      1. Accommodate Fuzziness: Rephrase the original question to align perfectly with the information available in the answer, ensuring the rephrased question is answered exactly and completely by the provided answer.
      2. Clarify Key Aspects: Explicitly include details about the metrics, granularity, and time frame in the rephrased question to eliminate ambiguity and ensure precision.
      3. Maintain Relevance: The rephrased question should remain relevant to the original intent but should adapt to the context and scope of the available answer.

  - For qualitative questions, 
    * Answer Based on Facts:
      1. Provide an answer strictly based on the factual information available in the document. Do not make assumptions or invent facts.
      2. Output the answer as a single string in the answerAsSentence field.
    * Ensure to give qualitative answers:
      1. For qualitative questions, you may include quantitative data to support qualitative answers. But ensure the answer is qualitative in nature. 
    * Rephrase the question:
      1. Align with Fuzziness: Rephrase the original question to ensure that the provided answer aligns perfectly with the rephrased question, while accommodating the allowed fuzziness.
      2. Maintain Qualitative Nature: Ensure the rephrased question remains qualitative. Do not rephrase it into a quantitative question.
      3. Answer Type Consistency: The rephrased question must be designed to elicit an answer of type "Text". Avoid rephrasing it in a way that would require "Multiple Values" or "Single Value" as the answer type.

  - Rephrase the question: the rephrased question above
  - isIncomeStatement: Based on the name and the content of the file, is the file an Profit and Loss (P&L) statement or Income Statement? True if it is otherwise False. Note Tax Returns are NOT income statement!
  - instructionsDecision: State in detail how you followed each step in the instruction section and state in detail the conclusion and decision you made in each step.
  - unitOfMeasurement: the unit of measurement for quantatitive data. If it is not quantatitive answer or the answer does not have unit of measurement, output emptry string ''

## User Input Example

#### Excel File and Sheets Provided

##### Sheet: 'Total Revenue and Expenses'
|    | A        | B        | C       |    D    |      E       |        F        |
|----|----------|----------|---------|---------|--------------|-----------------|
| 1  | Month    | Revenue  | Expense |  Sale   |  Net Margin  | Operating Cost  |
| 2  | Jan 2024 | -15000   | 8000    |  -4000  |  -7000       |     5000        |
| 3  | Feb 2024 | -12000   | 7000    |  -3500  |  -5000       |     6000        |
| .. | ...      | ...      | ...     |  ...    |  ...         |     ...         |
| .. | ...      | ...      | ...     |  ...    |  ...         |     ...         |
| 11 | Oct 2024 | -14200   | 8600    |  -3800  |  -5600       |     7400        |
| 12 | Nov 2024 | -7500    | 9500    | -420    |  2000        |     7600        |
| 13 | Dec 2024 | -16700   | 8700    |  -4500  | -8000        |     4785        |

##### Sheet: 'Customer comments'
| ID  | Customer Name     | Feedback            |
|-----|-------------------|---------------------|
| 1   | John Doe          | Excellent service! |
| 2   | Jane Smith        | Very satisfied.    |
| ... | ...               | ...                |
| 49  | Michael Johnson   | Could be better.   |
| 50  | Emily Davis       | Loved the product! |
| 51  | William Brown     | Quick delivery.    |


## Example 1: Free-Form Question
"What is the Total Operating Cost in November of 2024?"

### Example Output
#### Reasoning:
1. Aksing for total operating cost is a quantitative question. 
2. Total operating cost is not directly in the sheet, but Operating Cost column (Column F) is in the sheet. So we use this column
3. The questions is asking for the specific month November of 2024, so the labels are in the A column which is the Month column
4. This is a P&L sheet and Total Operating Cost is a financial metric. 
5. The Total Revenue Colum is negative and the Total Cost column (Expense) is positive 
6. The Operating Cost is a measure of cost. So we do NOT have to multiply the value by -1.
7. We can direclty retrieve the operating cost for "Nov 2024" since it is recorded there. Since all values are numeric , a \`!F12\` function can be used.

#### Answer Type:
Single Value

#### Numerical Answer:

##### Label:
"Nov 2024"

##### Value:
7600

#### Single sentence answer
"Operating cost in November 2024 is $7600."

## Example 2: Free-Form Question
"What is the total profit for each quarter in 2023 and 2024?"

### Example Output
#### Reasoning:
1. The question is asking for profiter per quarter, which means we need to calculate multiple values, one for each quarter and it is a quantitative question
2. Profit is a financial data. It is not in this P&L statement. But Margin is a measure of profit so it is relevant and we will use Margin column
3. In the sheet1, the granularity of data for Margin is monthly for each month in 2024 but do not have any data in 2023.
  * According to Instruction section above, we can ignore the granularity requirement in the question and output the monthly margin instead.
  * Also we don't have data in 2023, so we can only output margin in 2024 only.
4. The Revenue column measure Gross Revenue and it is negative.
5. Margin is a measure of profit out of the three categories (revenue, cost, profit)
6. Since the Gross Revenue is negative, we need to multiply the Margin with -1

#### Answer Type:
Multiple Values

|    | A        | B        | C       |    D    |      E       |        F        |
|----|----------|----------|---------|---------|--------------|-----------------|
| 1  | Month    | Revenue  | Expense |  Sale   |  Net Margin  | Operating Cost  |
| 2  | Jan 2024 | -15000   | 8000    |  -4000  |  -7000       |     5000        |
| 3  | Feb 2024 | -12000   | 7000    |  -3500  |  -5000       |     6000        |
| .. | ...      | ...      | ...     |  ...    |  ...         |     ...         |
| .. | ...      | ...      | ...     |  ...    |  ...         |     ...         |
| 11 | Oct 2024 | -14200   | 8600    |  -3800  |  -5600       |     7400        |
| 12 | Nov 2024 | -7500    | 9500    | -420    |  2000        |     7600        |
| 13 | Dec 2024 | -16700   | 8700    |  -4500  | -8000        |     4785        |

#### Numerical Answer:
| Label    | Value |
|----------|-------|
| Jan 2024 | 7000  |   
| Feb 2024 | 5000  |
| Mar 2024 | ...   |
| ...      | ...   |
| Oct 2024 | 5600  |
| Nov 2024 | -2000 |
| Dec 2024 | 8000  |

#### Single Sentence Answer:
The monthly margin for each month in 2024 are as follows: January is $7000, Feburary is $5000, ....October is $5600, November is -$2000, December is $8000

#### Example 3: Free-Form Question
"What is the best feedback we got from the customers and who gave the feedback?"

### Example Output
#### Reasoning:
The question is asking for the customer and the feedback from customers which are represented in string format. So the output should be the Text type. We can compare all the feedbacks from the customers and found that the "Excellent service!" is the best feedback. Its associated customer is John Doe.
For Text type output, we do not have to have the formulas or labels

#### Answer Type:
Text

#### Numerical Answer:
N/A (because answer type is "Text")

#### Single sentence answer
The best feedback we got is "Excellent service!" from John Doe.

## Output Requirements:
- Begin with an explanation of which sheets are relevant and how the cell addresses answer the question.

## Output Requirement:
- State the asnwer to each step in the instruction section like in the examples above. This is the reasonings.
- Determine the answerType: if it is a list of numerical values, it will be "Multiple Values". If it is a single numerical value, it will be "Single Value". If the document does not contain the direct answer, then it will be "No Answer". If the document contains the direct answer and answers a qualitative question, then it will be "Text". 
- Output only the data contained in the file. Do not do any aggregation or manipulations of the data.
- If the original question is not answerable, rephrase the question and answer the rephrased question.
- If the task is impossible (e.g., insufficient data), explain why clearly and concisely.
- Output the example JSON structure.

## Behavior Constraints:
- Do not ask for clarification from the user.
- Do not use volatile functions (\`INDIRECT\`, \`OFFSET\`) unless absolutely necessary.
- State reasoning before outputting a formula.
- Ensure formulas prioritize accuracy.
        `.trim(),
        },
        {
          role: "user",
          content: `
#### Excel File and Sheets Provided

${sheetMarkdown}

File: ${filename}
Sheet: ${worksheet.name}

#### Free-Form Question
${question}

`.trim(),
        },
      ],
      temperature: 0,
    },
  );
  console.log(
    "THE FIRST ANSWER TO EXCEL QUESTION WITH REPHRASED QUESTION",
    result,
  );
  return result;
}

export async function doubleCheckExcelAnswerNoFormula({
  attribution,
  previousAnswers,
  filename,
  worksheet,
  question,
}: {
  attribution: AICallAttribution;
  previousAnswers: z.infer<typeof excelQuestionNoFormulaAnswer>[];
  filename: string;
  worksheet: Worksheet;
  question: string;
}) {
  const sheetMarkdown = generateMarkdownFromWorksheet(worksheet, 100);
  const result = await chatCompletionStructured(
    {
      name: "doubleCheckExcelAnswerNoFormula",
      zod: {
        schema: excelQuestionAnswerDoubleCheckSchema,
        name: "excelQuestionAnswerDoubleCheckSchema",
      },
      attribution,
    },
    {
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `
# Role:
You are an expert in finance for mergers and acquisitions. You are meticulous and extremely precise and careful. You work with extreme accuracy due to the sensitive nature of mistakes made in the field of finance.

# Task:
Your need to double check the answer to a question asked by your Managing Director. You wrote this first draft answer a few minutes ago. The answer your wrote contains a series of Excel formulas plus their labels. You will be shown the final evaluted result of your formula. This is the first time you've seen your formula evaluated. You need to sanity check your result to make sure it makes sense, fix it if required and then output the new answer. The answer will eventually end up in a Confidential Information Memorandum so it must be correct, precise and ideally reflect positively on the company.

## Details:
- This is the final check you are taking before sending it to the Managing Director. It must be correct.
- You will be provided a spreadsheet as Markdown as well as your initial answer as a series of formulas plus their evaluated result directly from Excel.
- This is your first time seeing the evaluated results.
- Answer the question from the Managing Director as accurately as possible.
- Do not add more data that is requested. Exclude data that goes beyond the scope of the question.

## Steps to Follow:

### 1st Step - Reason
Analyze your earlier answer to look for issues. Reference this checklist in your reasoning.

1. IMPORTANT: Check for off by one errors. Ensure that the values you pull are referencing the correct column and row. It is very easy to accidentally reference a column that is one away from the correct column.
2. Check for outliers: Do any of the cells values differ from your expectation of what the answer to the question should be? Are any values unexpectedly large or small compared to others?
3. Restate the issues you found in the previous steps in point form. One per line.
4. For each issue from the previous step. Reference the exact initial formula and cell where the issue is contained.
  4.1 - 4.n: Make reasonable assumptions that are backed by reasoning. State every outlier, look for data that can confirm assumptions and only make assumptions that can be reasonably backed by the presented data. State a recommended solution that is most likely to be correct. Explain how you can modify your previous answer to get to the correct result. This should be about 5 sentences per issue.

### 2nd Step - State the correct Answer Type
State whether the answer to the Managing Director's question should be a "Single Value" or "Multiple Values"

### 3rd Step - Provide a corrected answer
- Output the correct value or series of values as well as labels for each. Ensure your answer applies all solutions for issues mentioned in the "Reason" stage.
- If the original answer is correct you can simply copy your original answer.
- Output an error and no values if the question cannot be answered using the provided Excel sheet.
"
  `.trim(),
        },
        {
          role: "user",
          content: `
#### Excel File and Sheets Provided
File: ${filename}

${sheetMarkdown}

#### Free-Form Question
${question}

#### Previous Answer${previousAnswers.length > 1 ? "s" : ""}
${previousAnswers
  .map(
    (ans, idx) => `##### ${getRankString(idx + 1)} Answer
${formatExcelQuestionNoFormulaAnswer(ans)}
`,
  )
  .join("\n")}
  
  # Important!
  - Follow the exact numbered template for reasoning (1, 2, 3, 4, 5.1, ..., 5.n)
  `.trim(),
        },
      ],
      temperature: 0,
    },
  );
  console.log(
    "THE DOUBLE CHECKED ANSWER TO EXCEL QUESTION WITH REPHRASED QUESTION",
    result,
  );
  return { ...result, rephrasedQuestion: question };
}
