import { z } from "zod";
import {
  type AICallAttribution,
  chatCompletionLogged,
  chatCompletionStructured,
} from "/app/nextapp/src/server/api/ai-calls/ai-call-utils";
import { type QnAPair } from "/app/nextapp/src/server/api/types/ai-qa.types";
import { type TableV2Schema } from "~/lib/types/agent";
import { formatFinalAnswer } from "../ai-qa";
import { type SubsectionContent } from "~/lib/types/default-outline";
import { type ChatCompletionMessageParam } from "openai/resources/index.mjs";

export const TableAiOutputSchema = z.object({
  sourceIds: z.array(z.number()),
  title: z.string(),
  headerRow: z.array(z.string()),
  rows: z.array(z.array(z.string())),
});

export async function createTable(
  attribution: AICallAttribution,
  qAndAWithIds: QnAPair[],
  content: SubsectionContent,
  companyDescription: string,
): Promise<z.infer<typeof TableV2Schema> | null> {
  const systemPrompt = `
# Role
You are an experienced data visualization assistant. Your task is to create Tables for dataset based on the your manager's instructions.
The tables will be used to create a Confidential Information Memorandum (CIM) and the readers of the document will be potential buyers.

## Input:
You will be given
1. Requirements: The requirements from your manager.
2. Data in the form of question and answer pairs which will each contain:
  a. A question
  b. An answer to the question
  c. A source ID for this question

#### Table Requirements:
* Combine related data into a single table only if the data aligns properly in rows and columns.
* Define row names and column names.
* Provide a descriptive title for the table.
* For data with a unit of measurement, make sure to add unit of measure to the corresponding header of the table inside (). For example "Profit ($'000)" or "Growth Rate (%)".

  `.trim();

  const tablePlanningUserPrompt = `I need you to help me first determine if its possible to create a table for these requirements, and if it is, output the table in markdown.

# Table Requirements
${content.instruction}
`;

  const userInputQnADataPrompt = `
# Summary of company for sale:
${companyDescription}

# Questions and answers about the company:
${qAndAWithIds
  .map(
    ({ answer, sourceID }) => `
## Source ID: ${sourceID}
${answer.rephrasedQuestion}

${formatFinalAnswer(answer)}
`,
  )
  .join("\n")}
  
## Requirements
The "Table Requirements" do not need to be a 100% match.
 - If a row or column is only missing a few values, then output that row/column with "N/A" in the missing cells.
 - If a value is not present but a very similar value is, include the similar value (example if 2024 Adjusted EBITDA is not available but 2024 SDE (Seller's Discretionary Earnings) is available, then output 2024 SDE)
 - If no data that relates to the table is available, then do not output a table.
`.trim();

  const tablePlanningMessages: ChatCompletionMessageParam[] = [
    {
      role: "system",
      content: systemPrompt,
    },
    {
      role: "user",
      content: tablePlanningUserPrompt,
    },
    {
      role: "assistant",
      content:
        "Sure, give me the input data and I will let you know if creating a table which matches the requirements is possible and output the table as markdown if it is.",
    },
    {
      role: "user",
      content: userInputQnADataPrompt,
    },
  ];

  const tablePlanningResponse = await chatCompletionLogged(
    {
      name: "tablePlanning",
      attribution,
    },
    {
      model: "gpt-4o",
      messages: tablePlanningMessages,
      temperature: 0,
    },
  );

  const formatAndJsonPrompt = `
# Format Tables
- Now, if the table was able to be created, please apply the following formatting rules and output it as JSON.
- If the table was not able to be created output null.

## Output Format:

### Data Handling and Formating Rules:
* Convert all dollar values to thousands of dollars and round to the nearest integer.
  - Labeling: When displaying these values, use ($'000) as the label table headers.
  - Put the table header in the first header row if the values in that column are obvious, otherwise put the unit in each column it applies in the header row.
* Round all other float number (such as percentage) to two decimal points. e.g. "3.8976%" -> "3.90%".
* Format large numbers with a comma. e.g. "1283890" -> "1,283,890"
* Example Conversion
  - Original Table:
    | Year |  Revenue ($)  |   Profit ($) |
    | 2021 |   719,231     |    253,717   |
    | 2022 |   1,027,900   |    700,100   | 

  - Converted table (values in thousands of dollars, rounded to the nearest integer):
    | ($'000) | Revenue  |  Profit  |
    |  2021   |   719    |   254    |
    |  2022   |  1,028   |   700    | 

### You don't have to try to incorporate all sources IDs and questions that are passed to you. Ignore the source IDs that are not used in the table.

### Provide the table structure in JSON format with the following properties
  * sourceIDs: source IDs of the input data which will be provided to you. Incorporate source IDs for the data you used to create the table. Do **NOT** include the IDs that are not related to the table
  * title: title description of the table
  * headerRow: The table header row. It should contain column names.
  * rows: The values of each row. Every row after the header.

## Example output:

{
  "sourceIDs": [2, 4, 5],
  "title": "Quarterly Sales Data",
  "headerRow": ["($'000)",       "Q1",    "Q2",    "Q3",    "Q4"],
  "rows: [
    ["Product A", "7,900", "8,953", "7,569", "8,198"],
    ["Product B", "64",    "55",    "61",    "90"],
    ["Product C", "300",   "357",   "296",   "412"],
  ],
}
`;

  const tableResponse = await chatCompletionStructured(
    {
      name: "createTable",
      zod: {
        schema: z.object({
          tableResult: TableAiOutputSchema.or(z.null()),
        }),
        name: "TableSchema",
      },
      attribution,
    },
    {
      model: "gpt-4o",
      messages: [
        ...tablePlanningMessages,
        {
          role: "assistant",
          content: tablePlanningResponse.choices[0]?.message.content,
        },
        {
          role: "user",
          content: formatAndJsonPrompt,
        },
      ],
      temperature: 0,
    },
  );
  if (tableResponse.tableResult == null) {
    return null;
  }
  return {
    plotType: "table-v2",
    ...tableResponse.tableResult,
    rows: [
      tableResponse.tableResult.headerRow,
      ...tableResponse.tableResult.rows,
    ],
  };
}
