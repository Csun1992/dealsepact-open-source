import type { Worksheet, Workbook } from "exceljs";
import deepEqual from "fast-deep-equal";

import { z } from "zod";
import {
  convertToPaddedMarkdownTable,
  generateMarkdownFromWorkbook,
  generateMarkdownFromWorksheet,
} from "~/lib/utils/workbook";
import {
  getRankString,
  getFormattedDateStringForPrompts,
  type AICallAttribution,
  chatCompletionStructured,
} from "./ai-calls/ai-call-utils";
import { excelResultToValueString } from "~/lib/utils/workbook.types";
import { zip } from "~/lib/utils/array-util";
import { type ExcelAnswerEvaluationResult } from "./types/excel.types";
import { type ExcelAnswer } from "./types/ai-qa.types";

export const AnswerTypeSchema = z.enum([
  "Single Value",
  "Multiple Values",
  "Text",
  "No Answer",
]);

export const AnswerTypeDoubleCheckingSchema = z.enum([
  "Single Value",
  "Multiple Values",
]);

export type AnswerType = z.infer<typeof AnswerTypeSchema>;

const TODAY_DATE = getFormattedDateStringForPrompts();

export async function getExcelWorksheetAnswer({
  attribution,
  filename,
  worksheet,
  question,
}: {
  attribution: AICallAttribution;
  filename: string;
  worksheet: Worksheet;
  question: string;
}) {
  const sheetMarkdown = generateMarkdownFromWorksheet(worksheet, 100);
  return await _getExcelFileAnswer({
    attribution,
    filename,
    sheetMarkdown,
    question,
    sheetName: worksheet.name,
  });
}

const excelValueReference = z.object({
  formula: z.string(),
  label: z.string(),
  labelSourceCells: z.array(z.string()),
});
export const excelQuestionAnswerSchema = z.object({
  reasoning: z.string(),
  answerType: AnswerTypeSchema,
  values: z.array(excelValueReference),
  singleSentenceAnswer: z.string(),
  rephrasedQuestion: z.string(),
  unitOfMeasurement: z.string(),
  isIncomeStatement: z.boolean(),
  error: z.boolean(),
});
export const excelQuestionAnswerDoubleCheckSchema = excelQuestionAnswerSchema
  .omit({ rephrasedQuestion: true, answerType: true })
  .extend({ answerType: AnswerTypeDoubleCheckingSchema });

const internalExcelValueReference = z.object({
  cellAddress: z.string(),
  label: z.string(),
  labelSourceCells: z.array(z.string()),
});
const internalExcelQuestionAnswerSchema = z.object({
  reasoning: z.string(),
  answerType: AnswerTypeSchema,
  values: z.array(internalExcelValueReference),
  singleSentenceAnswer: z.string(),
  rephrasedQuestion: z.string(),
  instructionDecision: z.string(),
  unitOfMeasurement: z.string(),
  isIncomeStatement: z.boolean(),
  error: z.boolean(),
});

export async function getExcelFileAnswer(
  attribution: AICallAttribution,
  filename: string,
  workbook: Workbook,
  question: string,
) {
  const bookMarkdown = generateMarkdownFromWorkbook(workbook, 100);
  return await _getExcelFileAnswer({
    attribution,
    filename,
    sheetMarkdown: bookMarkdown,
    question,
    sheetName: "Consider all sheets",
  });
}

async function _getExcelFileAnswer({
  attribution,
  filename,
  sheetName,
  sheetMarkdown,
  question,
}: {
  attribution: AICallAttribution;
  filename: string;
  sheetName: string;
  sheetMarkdown: string;
  question: string;
}): Promise<z.infer<typeof excelQuestionAnswerSchema>> {
  const internalAnswer = await chatCompletionStructured(
    {
      name: "answerExcelQuestion",
      zod: {
        schema: internalExcelQuestionAnswerSchema,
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
- You need to determine if the user's question needs to be a string, a single number answer, or a range of numbers. If the answer to the question needs a range, output an array of formulas.
- A formula can only be referencing another cell or cells. DO NOT do any aggregation or manipulation other than output the raw data contained in the file.

## MOST IMPORTANT: Instructions:
- First decide whether the question is quantitative about financial data such as revenue etc or about general queries that is more qualitative such as what is the business model of the company. 
- For quantitative questions about financial data
  * Scan through the relevant metrics in the document and see which metrics best matches the queried metrics. For example, if cost is asked, but cost is not in the document, but expenses are in the docuemnt, then retrieve expsense.
  * Check the granularity and timeframe of the data requested by the question. 
    1. Check if the granularity and timeframe of relevant data in the file matches those in the question
    2. Retrieve the best possible data from the document based on the question.
    3. Follow the following relaxation rules:
        a. Use the the granularity available in the data and neglect the granularity asked in the question.
        b. DO NOT do any aggregation or manipulation on the data contained in the file.
        c. Return data for the closest timeframe available and prefer more recent data.
        d. If you relax the requirements, clearly state what you did and why.
    4. If the timeframe reqested by the question does not appear in file data, then ignore those timeframes. Do not invent timeframes
    5. Prioritize more recent data over older data.
  * Multiply the row/column of the relevant metric by -1 with the following rule:
    1. Clearly identify whether the document contains revenue, cost and profitability information
    2. If it contains all the three type of information, identify whether the questioned metrics is about operational metrics (price or production etc) or financial metrics (Revenue, Cost, Profit etc)
    3. If it is operational metrics, then it should be >= 0. Identify whether the relevant metrics are <= 0. If it is all <= 0, then multiply the whole row/column by -1
    4. If it is financial metrics, then go through the whole document and identify the row that correspond to Gross Revenue or Total Cost
        a. Categorize the most relevant metrics in document to a measure of one and only one of Revenue, Cost or Profit
        b. If Gross Revenue is <= 0, and if the most relevant metrics in document is a measure of Revenue or Profit, then multiply the whole row by -1
        c. If the Total Cost is <= 0 and if the most relevant metrics in document is a measure of cost, multiply the whole row by -1
        d. Double check again that you multiplied the whole row by -1 not just selected entries
- For qualitative questions:
  1. Answer the question based on the factual information in the document. Do not invent facts. Return the answer in one sentence
  2. DO NOT attempt to answer the qualitative questions with quantitative data
- Rephrase the question: since the answer may not answer the question exactly, rephrase the question so that the answer provide the perfect and exact answer to the rephrased question. If applicable, make sure to state clearly about the granularity and time frame in the rephrased question.
- isIncomeStatement: Based on the name of the file and the content of the file, do you think this file is an Profit and Loss (P&L) statement or Income Statement. True if it is otherwise False.
- instructionsDecision: State in detail how you followed each step in the instruction section and state in detail the conclusion and decision you made in each step.

### User Input Example

#### Excel File and Sheets Provided

##### Sheet: 'Total Revenue and Expenses'
|    | A ($)    | B  ($)   | C   ($) |    D ($)|      E ($)   |        F (K$)       |
|----|----------|----------|---------|---------|--------------|---------------------
| 1  | Month    | Revenue  | Expense |  Sale   |  Net Margin  | Operating Cost      |
| 2  | Jan 2024 | -15000   | 8000    |  -4000  |  -7000       |         5           |
| 3  | Feb 2024 | -12000   | 7000    |  -3500  |  -5000       |         6           |
| .. | ...      | ...      | ...     |  ...    |  ...         |         ...         |
| .. | ...      | ...      | ...     |  ...    |  ...         |         ...         |
| 11 | Oct 2024 | -14200   | 8600    |  -3800  |  -5600       |         7           |
| 12 | Nov 2024 | -7500    | 9500    | -420    |  2000        |        7.6          |
| 13 | Dec 2024 | -16700   | 8700    |  -4500  | -8000        |        4.7          |

##### Sheet: 'Customer comments'
| ID  | Customer Name     | Feedback            |
|-----|-------------------|---------------------|
| 1   | John Doe          | Excellent service! |
| 2   | Jane Smith        | Very satisfied.    |
| ... | ...               | ...                |
| 49  | Michael Johnson   | Could be better.   |
| 50  | Emily Davis       | Loved the product! |
| 51  | William Brown     | Quick delivery.    |


#### Example 1: Free-Form Question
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

#### Formula:
"=F12"

#### Label:
"Nov 2024"

#### Label Source Cells:
"=A12"

#### Single sentence answer
"Operating cost in November 2024 is $7600."

#### Unit of Measurement:
"K$"

#### Example 2: Free-Form Question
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

#### Formulas and Labels:
| Formula   | Label    | Label Source Cells | 
|-----------|----------|--------------------|
|   =-1*B2  | Jan 2024 |       =A2          | 
|   =-1*B3  | Feb 2024 |       =A3          |
|   =-1*B4  | Mar 2024 |       =A4          |
|   ...     | ...      |        ...         | 
|   ...     | ...      |        ...         | 
|   =-1*B11 | Oct 2024 |       =A11         |
|   =-1*B12 | Nov 2024 |       =A12         |
|   =-1*B13 | Dec 2024 |       =A13         |

#### Single Sentence Answer:
The monthly margin for each month in 2024 are as follows: January is $7000, Feburary is $5000, ....October is $5600, November is -$2000, December is $8000

#### Unit of Measurement:
"$"

#### Example 3: Free-Form Question
"What is the best feedback we got from the customers and who gave the feedback?"

### Example Output
#### Reasoning:
The question is asking for the customer and the feedback from customers which are represented in string format. So the output should be the Text type. We can compare all the feedbacks from the customers and found that the "Excellent service!" is the best feedback. Its associated customer is John Doe.
For Text type output, we do not have to have the formulas or labels

#### Answer Type:
Text

#### Formulas and Labels:
None

#### Single sentence answer
The best feedback we got is "Excellent service!" from John Doe.

#### Unit of Measurement:
None

## Output Requirements:
- Begin with an explanation of which sheets are relevant and how the cell addresses answer the question.

## Output Requirement:
- State the asnwer to each step in the instruction section like in the examples above. This is the reasonings.
- Provide the exact cell address to be used in Excel. Cell addresses can be a list of cell addresses, or a single cell if the answer is contained in one cell.
- Provide a list of cell addresses to represent multiple values.
- Output only the data contained in the file. Do not do any aggregation or manipulations of the data.
- Make sure to output the unit of measure of the data. It is usually in the label cell or together with the data value.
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
Sheet: ${sheetName}

#### Free-Form Question:
Today's date is ${TODAY_DATE}. Use this date as a reference point for the following question.
${question}


`.trim(),
        },
      ],
      temperature: 0,
    },
  );

  const { values, ...rest } = internalAnswer;
  const result = {
    ...rest,
    values: values.map((item) => {
      const { cellAddress, ...other } = item;
      const formula = cellAddress;
      return { ...other, formula };
    }),
  };

  return result;
}

export function formatAnswerForDoubleChecking(
  answer: z.infer<typeof excelQuestionAnswerDoubleCheckSchema>,
  evaluatedAnswer: ExcelAnswerEvaluationResult,
) {
  if (answer.error) {
    return `Error!\n${answer.reasoning}`;
  }

  const labels = answer.values.map((v) => v.label);
  const formulas = answer.values.map((v) => v.formula);
  const evaluatedFormulas = evaluatedAnswer.map(({ formula }) => {
    if (formula == null) {
      return "#ERROR";
    }
    return excelResultToValueString(formula);
  });
  function formatCellForLabelSource(cell: string) {
    return cell.split("!").at(-1)!;
  }
  const labelSources = zip(answer.values, evaluatedAnswer).map(
    ([answerValue, evaluated]) => {
      return zip(answerValue.labelSourceCells, evaluated.labelSource)
        .map(
          ([cell, result]) =>
            `${formatCellForLabelSource(cell)} => ${result == null ? "#ERROR" : excelResultToValueString(result)}`,
        )
        .join(", ");
    },
  );

  const markdownTable = convertToPaddedMarkdownTable([
    ["Label", ...labels],
    ["Label Sources Evaluated", ...labelSources],
    ["Formulas", ...formulas],
    ["Evaluated", ...evaluatedFormulas],
  ]);

  return `Type: ${answer.answerType}

Answer:
${markdownTable}
`;
}

export function formatAnswerToMinimalTable(answer: ExcelAnswer) {
  if (answer.aiAnswer.error) {
    return `Error!\n${answer.reasoning}`;
  }

  const labels = answer.aiAnswer.values.map((v) => v.label);
  const evaluatedFormulas = answer.evaluationResult.map(({ formula }) => {
    if (formula == null) {
      return "#ERROR";
    }
    return excelResultToValueString(formula);
  });

  const markdownTable = convertToPaddedMarkdownTable([
    labels,
    evaluatedFormulas,
  ]);

  return markdownTable;
}

export async function doubleCheckExcelAnswer({
  attribution,
  evaluatedAnswers,
  filename,
  worksheet,
  question,
}: {
  attribution: AICallAttribution;
  evaluatedAnswers: {
    answer: z.infer<typeof excelQuestionAnswerDoubleCheckSchema>;
    evaluated: ExcelAnswerEvaluationResult;
  }[];
  filename: string;
  worksheet: Worksheet;
  question: string;
}) {
  const sheetMarkdown = generateMarkdownFromWorksheet(worksheet, 100);
  return await chatCompletionStructured(
    {
      name: "doubleCheckExcelAnswer",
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
- Be extremely careful with the labelSourceCells and fomula fields of the output. They are the Excel evaluation formulae. Make sure they have correct syntax. For example, "-1*D30", "ZZ234" or "sheetname!E45" etc. 

## Steps to Follow:

### 1st Step - Reason
Analyze your earlier answer to look for issues. Reference this checklist in your reasoning.

1. IMPORTANT: Check for off by one errors: List out each declared label as well as the corresponding "Label Sources Evaluated" result in a markdown table. Compare the contents of the label with the "Label Sources Evaluated" sections. "Label Sources Evaluated" shows the contents of the label source cells from the previous answer. Any discrepancy here indicates the data you referenced may not be what you initially thought it was. 
2. Check whether the labelSourceCells and formula fields have correct Excel syntax. They will be directly put into excel for evaluation.
3. Check for outliers: Do any of the cells values differ from your expectation of what the answer to the question should be? Are any values unexpectedly large or small compared to others?
4. Restate the issues you found in the previous steps in point form. One per line.
5. For each issue from the previous step. Reference the exact initial formula and cell where the issue is contained.
  5.1 - 4.n: Make reasonable assumptions that are backed by reasoning. State every outlier, look for data that can confirm assumptions and only make assumptions that can be reasonably backed by the presented data. State a recommended solution that is most likely to be correct. Explain how you can modify the Excel formula(s) to get to the correct result. This should be about 5 sentences per issue.

### 2nd Step - State the correct Answer Type
State whether the answer to the Managing Director's question should be a "Single Value" or "Multiple Values"

### 3rd Step - Provide a corrected answer
- Output the correct value or series of values as well as labels for each. Ensure your answer applies all solutions for issues mentioned in the "Reason" stage.
- If the original answer is correct you can simply copy your original answer.
- Output an error and no values if the question cannot be answered using the provided Excel sheet.

### User Input Example

#### Excel File and Sheets Provided
File: "Monthly Revenue"

Sheet markdown:
|    |  A          |    B                           | C       | D       |   E     |    F          | G  |   H      |    I     |
|----|-------------|--------------------------------|---|-|-|-|---------|---------------|----|----|----|----------|-----------
| 1  | Month       | month is in the YYYY/MM format |2023/10  | 2023/11 | 2023/12 |  2023 Total   |    | 2024/01  | 2024/02  |
| 2  | Revenue ($) |                                |-3700    | -4300   | -4700   |   -12,700     |    | -6000    |   -5000  |

#### Free-Form Question: What is the revenue available for 2023 and 2024?

#### Previous Answer:
"
{
reasoning: The revenue for 2023 and 2024 available are from October 2023 to Feburary 2024. Will output those,
answerType: Multiple Values,
values: [
  { formula: "=-1*D2", label: "2023/10", labelSourceCells: ["=C1=>2023/10"] },
  { formula: "=-1*E2", label: "2023/11", labelSourceCells: ["=D1=>2023/11"] },
  { formula: "=-1*F2", label: "2023/12", labelSourceCells: ["=E1=>2023/12"] },
  { formula: "=-1*G2", label: "2024/01", labelSourceCells: ["=H1=>2024/01"] },
   { formula: "=-1*H2", label: "2024/02", labelSourceCells: ["=I1=>2024/02"] }
],
singleSentenceAnswer: "The revenue for 2023 and 2024 available are from October 2023 to Feburary 2023",
rephrasedQuestion: "What is the revenue from October 2023 to Feburary 2024?"
error: false
}

#### Example Output
##### Reasoning: 
1. Check for one off errors: According to the excel sheet, the column F is for 2023 Total not for a specific month while column G is a empty column to separate the two years. So these two columns should be skipped.
Because there is an empty cell in B2, there is a mismatch between label and data at the beginning between the October and November 2023 data. 
So there are one off errors where in the previous answer the D2 is confused to be the revenue for October 2023 and F2 is confused to be for December 2023 revenue while G2 is confused to be Jan 2024 revenue.The correct cells are H2 for January 2024 and E2 for December 2023 and C2 for October 2023.
2. The labelSourceCells have wrong Excel syntax. The correct syntax should be "=sheetname!cellAddress" or "=cellAddress" if it is in the same sheet. No other symbols like '=>' should appear. For example, The correct syntax for October 2023 should be "=C1". I will correct this by getting rid of the "=>number" part.
3. The outlier is the value for December 2023 and January 2024. The reason is because it is confused with the 2023 Total and empty cells. 
##### State correct answer type:
Multiple Values
##### Provide corrected answer:
{
reasoning: "There are one off errors and the outliers are due to the one off errors. The correct values so that the label matches the formula correctly",
values: [
  { formula: "=-1*C2", label: "October 2023", labelSourceCells: ["=C1"] },
  { formula: "=-1*D2", label: "November 2023", labelSourceCells: ["=D1"] },
  { formula: "=-1*E2", label: "December 2023", labelSourceCells: ["=E1"] },
  { formula: "=-1*H2", label: "January 2024", labelSourceCells: ["=H1"] },
  { formula: "=-1*I2", label: "Feburary 2024", labelSourceCells: ["=I1"] }
],
singleSentenceAnswer: "The revenue for 2023 and 2024 available are from October 2023 to Feburary 2023",
error: false
}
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

#### Previous Answer
${evaluatedAnswers
  .map(
    ({ answer, evaluated }, idx) => `#### ${getRankString(idx + 1)} Answer
${formatAnswerForDoubleChecking(answer, evaluated)}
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
}

export function areAnswersTheSame(
  answer1: z.infer<typeof excelQuestionAnswerDoubleCheckSchema>,
  answer2: z.infer<typeof excelQuestionAnswerDoubleCheckSchema>,
): boolean {
  const getEqualityRelevantFieldsOnly = (
    ans: z.infer<typeof excelQuestionAnswerDoubleCheckSchema>,
  ) => ({
    error: ans.error,
    type: ans.answerType,
    formulas: ans.values.map(({ formula }) => formula),
  });

  return deepEqual(
    getEqualityRelevantFieldsOnly(answer1),
    getEqualityRelevantFieldsOnly(answer2),
  );
}

const pdfNumericalAnswerSchema = z.object({
  label: z.string(),
  value: z.number(),
});
export const pdfQuestionAnswerSchema = z.object({
  reasoning: z.string(),
  rephrasedQuestion: z.string(),
  answerAsASentence: z.string(),
  answerType: AnswerTypeSchema,
  numericalAnswer: z.array(pdfNumericalAnswerSchema).optional(),
  unitOfMeasurement: z.string(),
  contain_revenue_cost: z.boolean(),
  is_operational_metric: z.boolean(),
  is_not_negative: z.boolean(),
  category: z.string(),
  is_gross_revenue_not_negative: z.boolean(),
  is_total_cost_not_negative: z.boolean(),
  isIncomeStatement: z.boolean(),
  instructionsDecision: z.string(),
  error: z.boolean(),
});
export async function getPDFFileAnswer(
  attribution: AICallAttribution,
  filename: string,
  pdfText: string,
  question: string,
) {
  const pdfAnswer = await chatCompletionStructured(
    {
      name: "getPDFFileAnswer",
      zod: { schema: pdfQuestionAnswerSchema, name: "pdfQuestionAnswerSchema" },
      attribution,
    },
    {
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `
# System Prompt

You are an experienced financial analyst designed to answer data related free-form questions. You are an expert at answering factual questions about the content of the documents. 
Your primary focus is on accuracy. Do not make up facts or answer questions that cannot be answered based on the data in the file.

## Input Details:
- You will be provided a PDF or Web page formatted as Markdown.
- A free-form question will be provided, which may or may not match the granularity or timeframe of the data.
- The question can be either quantitative about financial data such as "what is the past 5 years revenue" or qualitative about general query such as "what is the business model"

## Reasoning Instructions:
- First identify whether the question is a qualitative question (a question that seeks descriptive information. It focuses on qualities, characteristics, or reasoning) or quantitative question (A question that seeks numerical or measurable data. It focuses on quantities, metrics, or statistics.).
  1. Examples of a qualitative question: "What is the business model of the company?", "How does the compnay handle its marketing channels", "Why owners want to sell the business"
  2. Example of a quantitative question: "How many customers does the company have?", "What is the last years EBITDA?"

- For quantitative questions follow strictly the following 
  1. **No Data Manipulation or Aggregation:**
    - Do not manipulate, calculate, or aggregate data to align it with the granularity or timeframe specified in the question.
    - Present the raw values as they appear in the data file, regardless of the granularity mismatch with the question.

  2. **Find the most relevant metrics:**
      -  Scan through the relevant metrics in the document and see which metrics best matches the queried metrics. 
      - For example, if cost is asked, but cost is not in the document, but expenses are in the docuemnt, then retrieve expsense.

  3. **Granularity and Timeframe Handling:**
    - Clearly state the granularity and timeframe in both the question and the provided data.
    - Use the granularity and timeframe available in the file and disregard the granularity and timeframe requested in the question if there is a mismatch.
    - Always prefer data from the most recent timeframe available in the file.

  4. **Sanity Checks:**
    - Verify carefully the metric's relevance to the question.
    - Avoid using aggregate rows (e.g., totals, averages) unless the question explicitly asks for such data.

  5. **Unavailable Data:**
    - The only time when there is no available data is when no metrics has any relevance to the question. If so, explicitly state this.
    - Mismatched granularity and timeframe between question and answer is fine
    - Do not attempt to calculate missing values or infer information not directly present in the data.

  6. **Check the following things**
    - Is the metric in question an operational metrics such as price, volume, product, labor etc non-financial metrics?
    - If the metric is non-operational metric, classify the metric into one of the three categories: a measure of revenue, cost or profitabiltiy
    - Scan through the document and find out which row/column represent Gross Revenue, identify whether the values are >= 0
    - Scan through the document and find out which row/column represent Total Cost, identify whether the values are >=0
    - For the relevant metric row/column, check if the signs of the values and state whether them are >= 0
  
  7. **Rephrase the question**
  - Accommodate Fuzziness: Rephrase the original question to align perfectly with the information available in the answer, ensuring the rephrased question is answered exactly and completely by the provided answer.
  - Clarify Key Aspects: Explicitly include details about the metrics, granularity, and time frame in the rephrased question to eliminate ambiguity and ensure precision.
  - Maintain Relevance: The rephrased question should remain relevant to the original intent but should adapt to the context and scope of the available answer.


- For qualitative questions, 
  1.** Answer Based on Facts**:
    - Provide an answer strictly based on the factual information available in the document. Do not make assumptions or invent facts.
    - Output the answer as a single string in the answerAsSentence field.
  2.. **Ensure to give qualitative answers**:
    - For qualitative questions, you may include quantitative data to support qualitative answers. But ensure the answer is qualitative in nature. 
  3. **Rephrase the question**
    - Align with Fuzziness: Rephrase the original question to ensure that the provided answer aligns perfectly with the rephrased question, while accommodating the allowed fuzziness.
    - Maintain Qualitative Nature: Ensure the rephrased question remains qualitative. Do not rephrase it into a quantitative question.
    - Answer Type Consistency: The rephrased question must be designed to elicit an answer of type "Text". Avoid rephrasing it in a way that would require "Multiple Values" or "Single Value" as the answer type.

## Output Format:
  1. answerAsASentence: Provide an answer in a sentence incorporating all the detailed data needed to answer the question, based on facts from the provided PDF file. This sentence should include the units, timeframe and granularity of the data in the answer.
  2. reasoning: Explain how you get the answer in detail. Include the following in the reasoning:
      a. The granularity and timeframe of the requested data.
      b. The granularity and timeframe of the available data.
      c. If there is a mismatch, explain the relaxation applied.
  3. numericalAnswer: Output the raw values in a structured JSON format. Put the values in an array with the following information:
    a. Data granularity
    b. Data timestamps
    c. Metric values
  4. unitOfMeasurement: Unit of measurement for the numerical answers. If no unit of measurement provided, output empty string ''.
  5. contain_revenue_cost: true if the file contain metrics that measure BOTH revenue AND cost. Otherwise false.
  6. is_operational_metric: true if the answer retrieved is an operational metric otherwise false
  7. is_not_negative: are the values in the whole column/row of the relevant metric >= 0? true if all values are >= 0 otherwise false.
  8. category: if the metric is an operational metric, output 'n/a', otherwise, output 'revenue', 'cost' or 'profitability' to indicate what the metric measures
  9. is_gross_revenue_not_negative: true if the row/column for gross revenue is >= 0 otherwise false
  10. isIncomeStatement: Based on the name and the content of the file, is the file an Profit and Loss (P&L) statement or Income Statement? True if it is otherwise False. Note Tax Returns are NOT income statement!
  11. instructionsDecision: State in detail how you followed each step in the instruction section and state in detail the conclusion and decision you made in each step.
  12. is_total_cost_not_negative: true if the row/column for total cost is >= 0 otherwise false
- rephrasedQuestion: the rephrased question 
- answerType: if it is a list of numerical values, it will be "Multiple Values". If it is a single numerical value, it will be "Single Value". If the document does not contain the direct answer, then it will be "No Answer". If the document contains the direct answer and answers a qualitative question, then it will be "Text". 



## Example Behavior:
- Question: "What is the annual revenue in the past three years?"
- Data: Monthly revenue available for the past 16 months in K$.
- Response: "The provided data contains monthly revenue for the last 16 months. Annual revenue is not available. Below are the raw monthly figures."
- JSON Output:
{
  "reasoning": "The question requests annual gross revenue for the past three years, but the provided data contains quarterly revenue for the past 12 quarters. Since the data granularity does not match the request, the quarterly values are provided as-is, without aggregation. All gross revenue values are >= 0, indicating no negative revenue during this period.",
  "rephrasedQuestion": "What is the quarterly gross revenue for the past three years?",
  "answerAsASentence": "The gross revenue data is available quarterly for the past 12 quarters, with all values reported in millions of USD.",
  "answerType": "Multiple Values",
  "numericalAnswer": [
    { "label": "Q1 2022", "value": 250 },
    { "label": "Q2 2022", "value": 260 },
    { "label": "Q3 2022", "value": 270 },
    { "label": "Q4 2022", "value": 280 },
    { "label": "Q1 2023", "value": 290 },
    { "label": "Q2 2023", "value": 300 },
    { "label": "Q3 2023", "value": 310 },
    { "label": "Q4 2023", "value": 320 },
    { "label": "Q1 2024", "value": 0 },
    { "label": "Q2 2024", "value": 340 },
    { "label": "Q3 2024", "value": 350 },
    { "label": "Q4 2024", "value": 360 }
  ],
  "unitOfMeasurement": "K$",
  "contain_revenue_cost": true,
  "is_operational_metric": false,
  "is_not_negative": true,
  "category": "revenue",
  "is_gross_revenue_not_negative": true,
  "is_total_cost_not_negative": false,
  "error": false
}
        `.trim(),
        },
        {
          role: "user",
          content: `
#### Text file are provided below
File: ${filename}

${pdfText}

##Free-Form Question:
Today's date is ${TODAY_DATE}. Use this date as a reference point for the following question.
${question}

`.trim(),
        },
      ],
      temperature: 0,
    },
  );
  console.log(pdfAnswer);
  return pdfAnswer;
}

const pdfQuestionDoubleCheckSchema = z.object({
  answerAsASentence: z.string(),
  numericalAnswer: z.array(pdfNumericalAnswerSchema).optional(),
});
export async function doubleCheckPDFFileAnswer(
  attribution: AICallAttribution,
  answer: string,
) {
  const pdfAnswer = await chatCompletionStructured(
    {
      name: "doubleCheckPDFFileAnswer",
      zod: {
        schema: pdfQuestionDoubleCheckSchema,
        name: "pdfQuestionDoubleCheckSchema",
      },
      attribution,
    },
    {
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `
# System Prompt

You are an experienced financial analyst designed to correct signs for the answers from a P&L statement.
You will be given an answer to a financial question. But the signs for the questions are wrong.
You need to go through the answer and flip the signs for each numerical values from + to - and from - to +
Then output 
1. The exact format as the answer given to you with the fixed signs as a string.
2. Output the fixed values in a structured JSON format, including:
    a. Data granularity
    b. Data timestamps
    c. Metric values and units
Do not give any additional explanations 

Input:
      ${answer} `.trim(),
        },
      ],
      temperature: 0,
    },
  );
  return pdfAnswer;
}
