import { z } from "zod";
import {
  type AICallAttribution,
  chatCompletionLogged,
  chatCompletionStructured,
} from "/app/nextapp/src/server/api/ai-calls/ai-call-utils";
import { type TableV2Schema } from "~/lib/types/agent";
import {
  DocumentType,
  type DocumentTypeReferenceSchema,
  type SubsectionContent,
} from "~/lib/types/default-outline";
import { type ChatCompletionMessageParam } from "openai/resources/index.mjs";
import { selectBestIncomeStatement } from "./document-selection-agent";
import { WorkbookSession } from "~/server/workbook-session";
import { generateMarkdownFromWorksheet } from "~/lib/utils/workbook";
import { prisma } from "~/server/db";
import { TableAiOutputSchema } from "./create-table-agent";
import { filterNulls } from "~/lib/utils/array-util";
import Logger from "~/server/utils/logger";

export type SourceType = { sourceID: number; fileId: number; pageNum?: number };

const MAX_NUM_YEARS_FOR_CONSIDERATION = 5;
export async function getFilesContentForFinancialOverview(
  attribution: AICallAttribution,
  documentTypeReference: z.infer<typeof DocumentTypeReferenceSchema>,
  sourcesMap: Map<string, number>,
) {
  if (
    documentTypeReference.yearsInConsideration.length >
    MAX_NUM_YEARS_FOR_CONSIDERATION
  ) {
    Logger.error("too-many-years-for-financial-overview-truncating", {
      data: { documentTypeReference },
    });
  }
  const yearsInConsideration = documentTypeReference.yearsInConsideration.slice(
    -MAX_NUM_YEARS_FOR_CONSIDERATION,
  );
  const documentTextIds = filterNulls(
    await Promise.all(
      yearsInConsideration.map((year) =>
        selectBestIncomeStatement(
          attribution,
          documentTypeReference.type,
          year,
        ),
      ),
    ),
  );
  if (documentTextIds.length === 0) {
    return null;
  }

  const documentTexts = await prisma.documentText.findMany({
    where: {
      id: { in: documentTextIds },
    },
    distinct: ["file_id"],
    include: { file: true },
  });
  const sources: SourceType[] = [];
  const targetFiles = await Promise.all(
    documentTexts.map(async (documentText) => {
      const { file_id, file, text, type, page_number } = documentText;
      const filePageNumStrKey = `${file_id}-${page_number}`;
      let sourceId = sourcesMap.get(filePageNumStrKey);
      if (!sourceId) {
        sourceId = sourcesMap.size + 1;
        sourcesMap.set(filePageNumStrKey, sourceId);
      }
      sources.push({
        sourceID: sourceId,
        fileId: file_id,
        pageNum: page_number,
      });
      if (type === "PDF_PAGE") {
        const fullPageTextArr = await prisma.documentText.findMany({
          where: { file_id: file_id },
          select: { text: true },
          orderBy: { page_number: "asc" },
        });
        const fileTexts = fullPageTextArr
          .map((pageText) => pageText.text)
          .join("\n");
        return `
      #### File Name: ${file.name}
      - File Content:  
      ${fileTexts} \n
      `;
      } else if (type === "EXCEL_SHEET_SUMMARY") {
        const wbSession = await WorkbookSession.open(file);
        const worksheet = wbSession.workbook.getWorksheet(text);
        if (worksheet == null) {
          throw new Error("Worksheet should not be missing here");
        }
        const sheetMarkdown = generateMarkdownFromWorksheet(worksheet, 100);
        return `
      #### File Name: ${file.name}
      - Sheet Name: ${text}
      - Sheet Content: 
      ${sheetMarkdown}\n
       `;
      }
      return "";
    }),
  );
  return {
    fileTexts: targetFiles.join("\n"),
    totalFiles: targetFiles.length,
    sources,
  };
}

export async function createFinancialOverviewTable(
  attribution: AICallAttribution,
  content: SubsectionContent,
  companyDescription: string,
  documentTypeReference: z.infer<typeof DocumentTypeReferenceSchema>,
  sourcesMap: Map<string, number>,
): Promise<z.infer<typeof TableV2Schema> | null> {
  const financialOverviewContent = await getFilesContentForFinancialOverview(
    attribution,
    documentTypeReference,
    sourcesMap,
  );
  if (financialOverviewContent == null) {
    return null;
  }
  const { fileTexts, totalFiles, sources } = financialOverviewContent;
  const statementInPrompt =
    documentTypeReference.type === DocumentType.BALANCE_SHEET
      ? "Balance Sheet"
      : "Income Statement";
  const systemPrompt = `
# Role
You are an experienced data visualization assistant working on an M&A deal. Your task is to create Tables based on the outline created by your managing director and the ${statementInPrompt}s provided to you.
The tables will be used to create a Confidential Information Memorandum (CIM) and the readers of the document will be potential buyers.

## The company for sale is:
${companyDescription}

## Input:
You will be given
* The outline suggested by the managing director. 
* A a list of ${totalFiles} Excel/PDF formatted ${statementInPrompt}(s)

## Table Requirements:
* Use Raw Values Only
  - Do not perform any calculations or manipulations. Use the exact numbers as they appear in the source statements.
* Substituting Similar Metrics
  - If a requested row metric does not appear in the document, but a closely related metric is available, substitute the related metric in the same row.
  - Apply this substituted metric consistently for that entire row.
  - Examples of allowable substitutions include but not limited to:
    1. Seller’s Discretionary Earnings (SDE) <-> EBITDA or Adjusted EBITDA
    2. Profit <-> Net Income or Net Margin
    3. Net Income <-> Net Operating Income
  - Metrics can be substituted if they measure similar aspects, such as revenue, cost, or profitability.
  - When making a substitution, use the new metric name as the row name.
    1. For example, in the outline, the rows requested are ["Operating Expenses", "Adjusted EBITDA", ""Net Income", "Revenue"]. But in the document, there is no operating expenses or Adjusted EBITDA. But "Expenses" and "SDE" are available. Then the new row names are ["Expenses", "SDE", "Net Income" , ""Revenue]
* Units of Measurement
  - Include units in parentheses alongside the metric name in the column header only (e.g., “2021 ($’000)” or “2023 (%)”).
* Place metrics as rows and time periods (annual, quarterly, or monthly) as columns.
* Create a table using the exact row and column order as provided in the outline.
* Concise Labels
  - Keep row and column names brief and visually clear for presentation (e.g., in a CIM).
* Descriptive Title
  - Provide a clear, descriptive title that summarizes the table’s contents.
  `.trim();

  const tablePlanningUserPrompt = `
# Follow These Instructions Step By Step
  * First, output one bullet point for each requested row and column, state which sources, if any, have the data to fill this row/column.
  * For the rows with no data at all, you do not have to output the row. Output any other rows even if they have missing values. For the rows with missing data, replace the missing data with "N/A"
  * State how many rows and columns would be present in a table using the available data. Remember, for row labels, use the row names that are available in the document
 `;

  const userInputQnADataPrompt = `
  ## Outline suggested the managing director is given by
  ${content.instruction}

  ## Files you use for finishing the task:
${fileTexts}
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
        "Sure, give me the input files and I will let you know if creating a table which matches the requirements is possible and output the table as markdown if it is.",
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
## Output Format:
Follow these rules
### Data Handling and Formating Rules:
* Convert all dollar values to thousands of dollars and round to the nearest integer.
  - Labeling: When displaying these values, use ($'000) as the label table headers.
* Round all other numbers (such as percentage) to two decimal points. e.g. "3.8976%" -> "3.90%".
* Format large numbers with a comma. e.g. "1283890" -> "1,283,890"
* Example Conversion
  - Original Table:
    |         | 2021 ($)      |   2022 ($)   |
    | Profit  |   719,231     |    253,717   |
    | Revenue |   1,027,900   |    700,100   | 

  - Converted table (values in thousands of dollars, rounded to the nearest integer):
    |         | 2021 ($'000)    |  2022 ($'000)  |  
    | Profit  |      719        |      254       |
    | Revenue |      1,028      |      700       | 

### Provide the table structure in JSON format with the following properties
  * title: title description of the table
  * headerRow: The table header row. It should contain column names.
  * rows: The values of each row. Every row after the header.

## Example output:

{
  "title": "Quarterly Sales Data",
  "headerRow": ["",       "Q1 ($'000)",    "Q2 ($'000)",    "Q3 ($'000)",    "Q4 ($'000)"],
  "rows: [
    ["Product A", "7,900", "8,953", "7,569", "8,198"],
    ["Product B", "64",    "55",    "61",    "90"],
    ["Product C", "300",   "357",   "296",   "412"],
  ],
}
`;

  const tableResponse = await chatCompletionStructured(
    {
      name: "createFinancialOverviewTable",
      zod: {
        schema: z.object({
          reasoning: z.string(),
          result: TableAiOutputSchema.or(z.null()),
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
  if (tableResponse.result == null) {
    return null;
  }
  const tableResult = {
    ...tableResponse.result,
    sourceIds: sources.map((source) => source.sourceID),
  };

  return {
    plotType: "table-v2",
    ...tableResult,
    rows: [tableResponse.result.headerRow, ...tableResponse.result.rows],
  };
}
