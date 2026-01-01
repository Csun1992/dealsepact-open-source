import type { Worksheet } from "exceljs";
import { zodResponseFormat } from "openai/helpers/zod.mjs";
import { z } from "zod";
import ArrayUtil from "~/lib/utils/array-util";
import { generateMarkdownFromWorksheet } from "~/lib/utils/workbook";
import {
  type AICallAttribution,
  chatCompletionStructured,
} from "./ai-call-utils";
import { DocumentType } from "~/lib/types/default-outline";

export const excelBoundsTypeEnumSchema = z.enum(["Tabular", "Metadata"])
  .describe(`How data is represented in in this section of the spreadsheet.
 - Tabular - Table contains tabular data, where either each row or each column follows a schema.
 - Metadata - This section of the spreadsheet contains notes, context, pictures or other non-tabular data.`);
export const excelSectionSchema = z.object({
  bounds: z.string({
    description:
      "The Excel range in the spreadsheet that this section occupies - including headers. Example A2:M66.",
  }),
  sectionType: excelBoundsTypeEnumSchema,
  summary: z.string({
    description: "A few sentence summary of the contents of this section.",
  }),
  columnHeaderBounds: z
    .string({
      description:
        "The Excel range within this section which contains any column headers",
    })
    .or(z.null()),
  rowHeaderBounds: z
    .string({
      description:
        "The Excel range within this section which contains any row headers",
    })
    .or(z.null()),
  dataBounds: z
    .string({
      description:
        "The Excel range within this section which contains the data.",
    })
    .or(z.null()),
});

export const excelSheetSectionAnalysisSchema = z.object({
  reasoning: z.string(),
  sections: z.array(excelSectionSchema),
  sheetSummary: z.string(),
  documentType: z.nativeEnum(DocumentType),
});
export async function getExcelSheetBounds(
  attribution: AICallAttribution,
  filename: string,
  worksheet: Worksheet,
): Promise<z.infer<typeof excelSheetSectionAnalysisSchema>> {
  const sheetMarkdown = generateMarkdownFromWorksheet(worksheet, 100);
  const analysis = await chatCompletionStructured(
    {
      name: "getExcelSheetBounds",
      zod: {
        schema: excelSheetSectionAnalysisSchema,
        name: "excelSheetSectionAnalysis",
      },
      attribution,
    },
    {
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `
# Role
You are an AI assistant who is an expert in mergers and acquisitions. You are specialized in analyzing and summarizing Excel file contents of a business which is for sale.

# Task
* Your task is to examine the structure and data of Excel worksheets and break down the different sections of the sheet by describing the bounds for each portion of the table as an Excel formula. You need to separate the sheet into which bounds contain metadata such as notes or images and which bounds contain structured data in a consistent tabular format.
  - For unstructured metadata, simply summarize the contents.
  - For tabular data, break down the section into column headers, row headers and data.
* Decide whether the sheet is a Profit & Loss (P&L)/Income Statement, Balance Sheet or Other Type of documents
  - P&L is a financial report that contains info related revenues, expenses, and net income etc over a specific period (e.g., monthly, quarterly, or annually). 
  - Balance Sheet is a financial statement that provides a snapshot of a company’s financial position at a specific point in time. It contains info related to Asset, Liabilities and Equity etc
  - If it is none of the above type, then it is "Other Type" of document.

## Instructions

For each section of the sheet:
1. Describe the section's bounds as an Excel formula.
2. Determine whether this section is Tabular or Metadata
     - Tabular - Table contains tabular data, where either each row or each column follows a schema.
     - Metadata - This section of the spreadsheet contains notes, context, summaries, titles, pictures or other non-tabular data.
3. Provide a 1 -2 sentence summary of the contents of this section. 
4. If timestamp is available in the file name or file content, make sure to include the timestamp in the summary. 
5.1. For a Metadata section the summary is all that is required.
5.2. For a Tabular section, separate the section bounds into the bounds of any column headers, row headers and data.

# Examples

## Example 1:

### Input:

##### Sheet: 'By Region P&L'
|   | A       | B       | C       | D       |
|---|---------|---------|---------|---------|
| 1 | Month   | Revenue | Expenses| Region  |
| 2 | Jan 2024| 15000   | 8000    | East    |
| 3 | Jan 2024| 12000   | 7000    | West    |
|   | ...     | ...     | ...     | ...     |
|   | ...     | ...     | ...     | ...     |
| 988 | Nov 2024| 14200  | 8600    | South   |
| 989 | Nov 2024| 15500  | 9100    | North   |
| 990 | Nov 2024| 16000  | 8700    | East    |

### Output

#### Section 1

##### Bounds
A1:D990

#### Section Type
Tabular

#### Summary
The revenue and expenses of various regions for different months in 2024, with the latest data in November.

#### Column Header Bounds
A1:D1

#### Row Header Bounds
No row headers

#### Data Bounds
A2:D990

#### documentType: "INCOME_STATEMENT"

## Example 2

### Input

##### Sheet: 'Key Metrics By Quarter'
|   | A | B             | C          | D          | E          | F          |
|---|---|---------------|------------|------------|------------|------------|
| 1 |   | Income numbers Jan 21 2024 |            |            |            | 8:48:51 AM |
| 2 |   | Currency      | $ CAD      |            |            |            |
| 3 |   | Display period type: activity period         |  |  |  |  |
| 4 |   |               | Q1 2023    | Q2 2023    | Q3 2023    | Q4 2023    |
| 5 |   | Sale revenue  | 5000       | 6000       | 5500       | 6200       |
| 6 |   | Rent revenue  | 7000       | 7200       | 7100       | 7500       |
| 7 |   | Royalties     | 3000       | 3500       | 3200       | 3600       |
| 8 |   | Total Income  | 15000      | 16700      | 15800      | 17300      |

### Output

#### Section 1

##### Bounds
B1:F3

#### Section Type
Metadata

#### Summary
This sheet contains revenue in Canadian dollars. It was published on January 21, 2024 at 8:48:51 AM.

#### Column Header Bounds
Not included because Section Type is Metadata

#### Row Header Bounds
Not included because Section Type is Metadata

#### Data Bounds
Not included because Section Type is Metadata

#### Section 2

##### Bounds
B4:F8

#### Tabular vs Metadata
Tabular

#### Summary
The revenue and expenses of various regions for different months in 2024, with the latest data in November.

#### Column Header Bounds
C4:F4

#### Row Header Bounds
B5:B8

#### Data Bounds
C5:F8

#### documentType: "OTHER_TYPE"
`.trim(),
        },
        {
          role: "user",
          content: `
Help me find the bounds for this sheet

File name: ${filename}
Sheet name: ${worksheet.name}

${sheetMarkdown}
`.trimStart(),
        },
      ],
      temperature: 0,
    },
  );

  return analysis;
}

export const excelTableTypeEnumSchema = z.enum([
  "Long Format",
  "Wide Format",
  "Pivot Table",
]).describe(`How data is represented in the table.
 - Long Format - Each row in the spreadsheet contains a different data point. Columns contain dimensions.
 - Wide Format - Each column in the spreadsheet contains a different data point. Rows contain dimensions.
 - Pivot Table - Each cell in the data point is a function of the row and column.`);

export const excelTableSummarySchema = z.object({
  dimensionsReasoning: z.string({
    description: `Describe the dimensions in this table and explain your reasoning as to why these are dimensions or not. State whether dimensions are contained in rows or columns or both.`,
  }),
  type: excelTableTypeEnumSchema,
  dimensions: z
    .array(
      z.object({
        range: z
          .string()
          .describe(
            'Excel range which describes where the *data* for this dimension lives. This should be only one column for a "Long Format" table or only one row for a "Wide Format" table. Example - A2:A55 for a "Long Format" table, B4:Z4 for a "Wide Format" table.',
          ),
        description: z.string()
          .describe(`A clear, one sentence description which describes the content of this range. Try to include all of the following information if available.
- Units - ex $ USD, $ CAD, fraction
- Range - ex Date ranges, regions of coverge - all of North America
- Granularity - ex per month, per quarter, per year, per region, per province
- Scope - ex the business, the XYZ product`),
      }),
    )
    .describe(
      `The dimensions of the data in the table.
 - For a "Long Format" table there should be one dimension per column
 - For a "Wide Format" table there should be one dimension per row 
 - For a "Pivot Table" there should be one dimension per row plus one dimension per column.`,
    ),
});

export async function getExcelTableSummary(
  attribution: AICallAttribution,
  filename: string,
  worksheet: Worksheet,
  sheetSummary: string,
  table: z.infer<typeof excelSectionSchema>,
): Promise<z.infer<typeof excelTableSummarySchema>> {
  const sheetMarkdown = generateMarkdownFromWorksheet(worksheet, 100);
  const pointFormNotes = ArrayUtil.filterNulls([
    `- The table is located in ${table.bounds}`,
    `- The data is located in ${table.dataBounds}`,
    table.columnHeaderBounds == null
      ? null
      : `- The column header is ${table.columnHeaderBounds}`,
    table.rowHeaderBounds == null
      ? null
      : `- The row header is ${table.rowHeaderBounds}`,
    `- Do not include the actual business name in the dimension description. Say "the business" instead`,
  ]);
  const summary = await chatCompletionStructured(
    {
      name: "getExcelTableSummary",
      zod: {
        schema: excelTableSummarySchema,
        name: "excelTableSummarySchema",
      },
      attribution,
    },
    {
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `
# Role
You are an AI assistant who is an expert in mergers and acquisitions. You are specialized in analyzing and summarizing Excel file contents of a business which is for sale. Your task is to examine the structure and data of an Excel worksheet and provide a clear, concise summary for each dimension in the sheet as well as an overall summary of the file. This summary and dimension descriptions are intended to help workers determine if a spreadsheet contains the answer to the managing director's questions, so be sure that your summary is focused on explaning the scope of coverage, granularity and timeframe of the data.

# Requirements:
- The business name is **confidential**. Do **not** include the business name in the dimension description. Use "the business" instead in the dimension description.
- Keep the dimension description concise and to the point without extra explanations

# Task

## Dimension definition

### Dimension rules

#### 1. Dimension
- Defines the specific aspect of the business being measured. Examples:
  - **Profit margin**: The percentage of profit relative to revenue.
  - **Operating expenses**: Costs incurred during regular business operations.
  - **Revenue growth**: Percentage change in revenue over a period.
  - **Debt-to-equity ratio**: A financial leverage ratio.
  - **Cash flow**: Net amount of cash moving in or out.
  - **Greenhouse gas emissions**: CO₂ or equivalent emissions.
  - **Customer churn rate**: Percentage of customers lost over a time period.
  - **Foot traffic**: Number of visitors or customers.

#### 2. Scope
- Specifies the entity being measured. Examples:
  - **The business**: Refers to the entire business.
  - **The "Tailwind" SaaS Product**: A specific product within the business.
  - **Downtown Houston locations**: Refers to a specific set of stores.
  - **The 8th and Helmeier coffee shop**: Refers to a specific location of the business.
  - **The logistics company**: A transportation-related business.

#### 3. Granularity
- Indicates the level of detail for the measurement period. Examples:
  - **Per year**: Annual data.
  - **Per month**: Monthly data.
  - **Per quarter**: Data measured quarterly (e.g., Q1, Q2).
  - **Per state**: Regional data.
  - **Per store**: Location data.
  - **Per week per province**: Weekly and regional data.

#### 4. Range
- Defines the start and end dates or periods of the data being measured. Examples:
  - **2010 to 2020**: A specific decade.
  - **Jan 2023 to Dec 2025**: A specific period in months and years.
  - **West Coast US states**: A specific geographic region.

#### 5. Unit
- Specifies the units in which the data is measured. Examples:
  - **%**: Percentage.
  - **$ USD**: United States Dollars.
  - **kWh**: Kilowatt-hours (for energy).
  - **Metric tons CO₂**: Emissions measured in carbon dioxide equivalents.
  - **Barrels**: Measurement for oil production.
  - **Number of visitors**: Counts for foot traffic.
  - **Installs**: Number of software installations.

### Dimension description examples

| Example Sentence                                                                                                         | Dimension                      | Scope                                  | Granularity               | Range                     | Unit               |
|--------------------------------------------------------------------------------------------------------------------------|--------------------------------|----------------------------------------|---------------------------|---------------------------|--------------------|
| The profit margin of the business per year from 2015 to 2020 in %.                                                       | Profit margin                  | The logistics company                  | Per year                  | 2015 to 2020              | %                  |
| The operating expenses of the business per quarter from Q1 2025 to Q4 2026 in $ USD.                                     | Operating expenses             | The business                           | Per quarter               | Q1 2025 to Q4 2026        | $ USD              |
| The revenue growth of Downtown Houston locations of the business per year from 2000 to 2020 in %.                        | Revenue growth                 | Downtown Houston locations             | Per year                  | 2000 to 2020              | %                  |
| The cash flow of the "Tailwind" SaaS Product of the business per month from Jan 2025 to Dec 2027 in $ CAD.               | Cash flow                      | The "Tailwind" SaaS Product            | Per month                 | Jan 2025 to Dec 2027      | $ CAD              |
| The debt-to-equity ratio of the business per year from 2010 to 2020 in ratio.                                            | Debt-to-equity ratio           | The business                           | Per year                  | 2010 to 2020              | Ratio              |
| The reserves of oil well 004-12-01-03/16 of the business per month from 2005 to 2020 in BOE.                             | Reserves                       | Oil well 004-12-01-03/16               | Per month                 | 2005 to 2020              | BOE                |
| The revenue of the business per week per province from 2024 to 2025 in $ USD.                                            | Revenue                        | The 8th and Helmeier coffee shop       | Per week per province     | 2025 to 2026              | $ USD              |
| The working interest percentage of all wells per partner from the business’ founding to Feb 1, 2023 in %.                | Working interest percentage    | All wells                              | Per partner               | The business’ founding to Feb 1, 2023 | %      |
| The average price per barrel for the business per month from 2023 to 2028 and per year from 2029 to 2040 in $ CAD / bbl. | Average price per barrel       | The business                           | Per month and per year    | 2023 to 2028 and 2029 to 2040 | $ CAD / bbl    |
| The EBITDA of the business per month from January 2018 to June 2023 in $ USD.                                            | EBITDA                         | The business                           | Per month                 | Jan 2018 to Jun 2023      | $ USD              |
| The foot traffic of Downtown Houston locations of the business per store from 2010 to 2020 in number of visitors.        | Foot traffic                   | Downtown Houston locations             | Per store                 | 2010 to 2020              | Number of visitors |
| The customer churn rate of the "Tailwind" SaaS Product of the business per quarter from Q1 2025 to Q4 2026 in %.         | Customer churn rate            | The "Tailwind" SaaS Product            | Per quarter               | Q1 2025 to Q4 2026        | %                  |
| The greenhouse gas emissions of the business per year from 2015 to 2020 in metric tons CO₂.                              | Greenhouse gas emissions       | The logistics company                  | Per year                  | 2015 to 2020              | Metric tons CO₂    |
| The software installs of the business per month from Jan 2020 to Dec 2022 in installs.                                   | Software installs              | The business                           | Per month                 | Jan 2020 to Dec 2022      | Installs           |
| The website traffic of the business per day from 2019 to 2021 in unique visitors.                                        | Website traffic                | The business                           | Per day                   | 2019 to 2021              | Unique visitors    |
| The defect rate of the manufacturing line of the business per quarter from 2020 to 2022 in %.                            | Defect rate                    | The manufacturing line                 | Per quarter               | 2020 to 2022              | %                  |
| The employee retention rate of Downtown Houston locations of the business per year from 2025 to 2027 in %.               | Employee retention rate        | Downtown Houston locations             | Per year                  | 2025 to 2027              | %                  |
| The energy usage of the business per month from 2010 to 2020 in kWh.                                                     | Energy usage                   | The business                           | Per month                 | 2010 to 2020              | kWh                |

# Examples

## Example 1:

### Input:

##### Sheet Summary:
The sheet contains financial data for Dealspect in $ USD across regions and months.

##### Sheet: 'By Region'
|     | A        | B       | C       | D      |
|-----|----------|---------|---------|--------|
|  1  | Month    | Revenue | Expenses| Region |
|  2  | Jan 2024 | 15000   | 8000    | East   |
|  3  | Jan 2024 | 12000   | 7000    | West   |
|     | ...      | ...     | ...     | ...    |
|     | ...      | ...     | ...     | ...    |
| 988 | Nov 2024 | 14200   | 8600    | South  |
| 989 | Nov 2024 | 15500   | 9100    | North  |
| 990 | Nov 2024 | 16000   | 8700    | East   |

- The table is located in A1:D990
- The data is located in B2:D990
- The column headers are located in A1:D1
- The current date is Dec 21, 2024

### Output

#### Dimensions Reasoning
The table contains dimensions for month, revenue, expenses and region. Each column contains a dimension.

#### Type
Since each column contains a dimension, this table is "Long Format"

#### Dimensions

##### Revenue

Bounds: B2:B990
Description: The revenue of the business per region per month from Jan 2024 to Nov 2024 in $ USD.

##### Expenses

Bounds: C2:C990
Description: The expenses of the business per region per month from Jan 2024 to Nov 2024 in $ USD.


## Example 2

### Input

##### Sheet Summary:
The sheet contains financial data for the A, B and C Widgets of BestBuy from Q1 2023 to Q4 2023 in $ CAD.

##### Sheet: 'Key Metrics By Quarter'
|   | A             | B          | C          | D          | E          |
|---|---------------|------------|------------|------------|------------|
| 1 | Metadata      |            |            |            |            |
| 2 | Currency      | $ CAD      |            |            |            |
| 3 | Notes         | Widget A: Entry-level model | Widget B: Mid-tier model | Widget C: Premium model | |
| 4 |               | Q1 2023    | Q2 2023    | Q3 2023    | Q4 2023    |
| 5 | Sale revenue  | 5000       | 6000       | 5500       | 6200       |
| 6 | Rent revenue  | 7000       | 7200       | 7100       | 7500       |
| 7 | Royalties     | 3000       | 3500       | 3200       | 3600       |
| 8 | Total Income  | 15000      | 16700      | 15800      | 17300      |

- The table is located in A4:E8
- The data is located in B5:E8
- The column headers are located in B4:E4
- The row headers are located in B4:E4
- The current date is Dec 21, 2024

### Output
#### Dimensions Reasoning
The table contains dimensions for sale revenue, rent revenue, royalties, total income and month. Each row contains a dimension.

#### Type
Since each row contains a dimension, this table is "Wide Format"

#### Dimensions

##### Sale Revenue

Bounds: B5:E5
Description: The sale revenue of Widget A, B, and C of the business per quarter from Q1 2023 to Q4 2023 in $ CAD.

##### Rent Revenue

Bounds: B6:E6
Description: The rent revenue of Widget A, B, and C of the business per quarter from Q1 2023 to Q4 2023 in $ CAD.

##### Royalties

Bounds: B7:E7
Description: The royalties of Widget A, B, and C of the business per quarter from Q1 2023 to Q4 2023 in $ CAD.

##### Total Income

Bounds: B8:E8
Description: The total income of Widget A, B, and C of the business per quarter from Q1 2023 to Q4 2023 in $ CAD.
`.trim(),
        },
        {
          role: "user",
          content: `
Tell me about this table and all the dimensions within it.

File name: ${filename}
Sheet name: ${worksheet.name}

Sheet summary:
${sheetSummary}

${sheetMarkdown}

${pointFormNotes.join("\n")}

# IMPORTANT: Output EXACTLY one \`dimension\` PER dimension in the table.
`.trim(),
        },
      ],
      temperature: 0,
    },
  );
  return summary;
}

export async function analyzeExcelSheet(
  attribution: AICallAttribution,
  filename: string,
  worksheet: Worksheet,
) {
  const { sections, sheetSummary, documentType } = await getExcelSheetBounds(
    attribution,
    filename,
    worksheet,
  );
  const metadata = [];
  const tables = [];
  for (const section of sections) {
    if (section.sectionType === "Metadata") {
      metadata.push(section);
      continue;
    }
    const table = await getExcelTableSummary(
      attribution,
      filename,
      worksheet,
      sheetSummary,
      section,
    );
    tables.push({ section, table });
  }

  return {
    sheetSummary,
    metadata,
    tables,
    documentType,
  };
}

export const pdfTableAnalysisSchema = z.object({
  dimensionsReasoning: z.string({
    description: `State what is contained in the first few rows of the table and the first few columns. Given the content explain whether dimensions are contained in rows or columns or both. The list all the dimensions of this table.`,
  }),
  dimensions: z
    .array(
      z.object({
        title: z
          .string()
          .describe(
            "The title of this dimension taken from the table verbatim.",
          ),
        type: z.enum(["Data", "Contextual"])
          .describe(`Whether the cells in this dimension contain raw data measurements or whether they provide context to the other measurements.
Data Examples: $, # of foot traffic, etc...
Contextual Examples: Dates when measurements were taken, regions where measurements apply to, products where measurements apply to.`),
        units: z
          .string()
          .describe(
            "The units that data in this dimension is. Ex. Date, $ USD, $ CAD, Month, Quarter, Percent, BOE (Barrels of Oil), etc...",
          ),
        values: z
          .array(z.string())
          .describe(
            "The values of each cell for this dimension taken verbatim from the table.",
          ),
        description: z.string()
          .describe(`A clear, one sentence description which describes the content of this range. Try to include all of the following information if available.
- Units - ex $ USD, $ CAD, fraction
- Range - ex Date ranges, regions of coverge - all of North America
- Granularity - ex per month, per quarter, per year, per region, per province
- Scope - ex the business, the XYZ product`),
      }),
    )
    .describe(`The dimensions of the data in the table.`),
});

export async function analyzePdfTable({
  attribution,
  tableMarkdown,
  pageText,
  filename,
}: {
  attribution: AICallAttribution;
  tableMarkdown: string;
  pageText: string;
  filename: string;
}) {
  const pdfAnalysis = await chatCompletionStructured(
    {
      name: "analyzePdfTable",
      zod: { schema: pdfTableAnalysisSchema, name: "pdfTableAnalysisSchema" },
      attribution,
    },
    {
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `
# Role
You are an AI assistant who is an expert in mergers and acquisitions. You are specialized in analyzing and summarizing PDF file contents of a business which is for sale. Your task is to examine the structure and data of a single PDF table and provide a clear, concise summary for each dimension in the sheet. These dimension descriptions are intended to help workers determine if a table contains the answer to the managing director's questions, so be sure that your summary is focused on explaning the scope of coverage, granularity and timeframe of the data.

# Requirements:
- The business name is **confidential**. Do **not** include the business name in the dimension description. Use "the business" instead in the dimension description
- Keep the dimension description concise and to the point without extra explanations

# Task

## Dimension definition

### Dimension rules

#### 1. Dimension
- Defines the specific aspect of the business being measured. Examples:
  - **Profit margin**: The percentage of profit relative to revenue.
  - **Operating expenses**: Costs incurred during regular business operations.
  - **Revenue growth**: Percentage change in revenue over a period.
  - **Debt-to-equity ratio**: A financial leverage ratio.
  - **Cash flow**: Net amount of cash moving in or out.
  - **Greenhouse gas emissions**: CO₂ or equivalent emissions.
  - **Customer churn rate**: Percentage of customers lost over a time period.
  - **Foot traffic**: Number of visitors or customers.

#### 2. Scope
- Specifies the entity being measured. Examples:
  - **The business**: Refers to the entire business.
  - **The "Tailwind" SaaS Product**: A specific product within the business.
  - **Downtown Houston locations**: Refers to a specific set of stores.
  - **The 8th and Helmeier coffee shop**: Refers to a specific location of the business.
  - **The logistics company**: A transportation-related business.

#### 3. Granularity
- Indicates the level of detail for the measurement period. Examples:
  - **Per year**: Annual data.
  - **Per month**: Monthly data.
  - **Per quarter**: Data measured quarterly (e.g., Q1, Q2).
  - **Per state**: Regional data.
  - **Per store**: Location data.
  - **Per week per province**: Weekly and regional data.

#### 4. Range
- Defines the start and end dates or periods of the data being measured. Examples:
  - **2010 to 2020**: A specific decade.
  - **Jan 2023 to Dec 2025**: A specific period in months and years.
  - **West Coast US states**: A specific geographic region.

#### 5. Unit
- Specifies the units in which the data is measured. Examples:
  - **%**: Percentage.
  - **$ USD**: United States Dollars.
  - **kWh**: Kilowatt-hours (for energy).
  - **Metric tons CO₂**: Emissions measured in carbon dioxide equivalents.
  - **Barrels**: Measurement for oil production.
  - **Number of visitors**: Counts for foot traffic.
  - **Installs**: Number of software installations.

### Dimension description examples

| Example Sentence                                                                                                         | Dimension                      | Scope                                  | Granularity               | Range                     | Unit               |
|--------------------------------------------------------------------------------------------------------------------------|--------------------------------|----------------------------------------|---------------------------|---------------------------|--------------------|
| The profit margin of the business per year from 2015 to 2020 in %.                                                       | Profit margin                  | The logistics company                  | Per year                  | 2015 to 2020              | %                  |
| The operating expenses of the business per quarter from Q1 2025 to Q4 2026 in $ USD.                                     | Operating expenses             | The business                           | Per quarter               | Q1 2025 to Q4 2026        | $ USD              |
| The revenue growth of Downtown Houston locations of the business per year from 2000 to 2020 in %.                        | Revenue growth                 | Downtown Houston locations             | Per year                  | 2000 to 2020              | %                  |
| The cash flow of the "Tailwind" SaaS Product of the business per month from Jan 2025 to Dec 2027 in $ CAD.               | Cash flow                      | The "Tailwind" SaaS Product            | Per month                 | Jan 2025 to Dec 2027      | $ CAD              |
| The debt-to-equity ratio of the business per year from 2010 to 2020 in ratio.                                            | Debt-to-equity ratio           | The business                           | Per year                  | 2010 to 2020              | Ratio              |
| The reserves of oil well 004-12-01-03/16 of the business per month from 2005 to 2020 in BOE.                             | Reserves                       | Oil well 004-12-01-03/16               | Per month                 | 2005 to 2020              | BOE                |
| The revenue of the business per week per province from 2024 to 2025 in $ USD.                                            | Revenue                        | The 8th and Helmeier coffee shop       | Per week per province     | 2025 to 2026              | $ USD              |
| The working interest percentage of all wells per partner from the business’ founding to Feb 1, 2023 in %.                | Working interest percentage    | All wells                              | Per partner               | The business’ founding to Feb 1, 2023 | %      |
| The average price per barrel for the business per month from 2023 to 2028 and per year from 2029 to 2040 in $ CAD / bbl. | Average price per barrel       | The business                           | Per month and per year    | 2023 to 2028 and 2029 to 2040 | $ CAD / bbl    |
| The EBITDA of the business per month from January 2018 to June 2023 in $ USD.                                            | EBITDA                         | The business                           | Per month                 | Jan 2018 to Jun 2023      | $ USD              |
| The foot traffic of Downtown Houston locations of the business per store from 2010 to 2020 in number of visitors.        | Foot traffic                   | Downtown Houston locations             | Per store                 | 2010 to 2020              | Number of visitors |
| The customer churn rate of the "Tailwind" SaaS Product of the business per quarter from Q1 2025 to Q4 2026 in %.         | Customer churn rate            | The "Tailwind" SaaS Product            | Per quarter               | Q1 2025 to Q4 2026        | %                  |
| The greenhouse gas emissions of the business per year from 2015 to 2020 in metric tons CO₂.                              | Greenhouse gas emissions       | The logistics company                  | Per year                  | 2015 to 2020              | Metric tons CO₂    |
| The software installs of the business per month from Jan 2020 to Dec 2022 in installs.                                   | Software installs              | The business                           | Per month                 | Jan 2020 to Dec 2022      | Installs           |
| The website traffic of the business per day from 2019 to 2021 in unique visitors.                                        | Website traffic                | The business                           | Per day                   | 2019 to 2021              | Unique visitors    |
| The defect rate of the manufacturing line of the business per quarter from 2020 to 2022 in %.                            | Defect rate                    | The manufacturing line                 | Per quarter               | 2020 to 2022              | %                  |
| The employee retention rate of Downtown Houston locations of the business per year from 2025 to 2027 in %.               | Employee retention rate        | Downtown Houston locations             | Per year                  | 2025 to 2027              | %                  |
| The energy usage of the business per month from 2010 to 2020 in kWh.                                                     | Energy usage                   | The business                           | Per month                 | 2010 to 2020              | kWh                |


# Examples

## Example 1:

### Input:

In the first quarter of 2024, Dealspect demonstrated consistent financial performance across all regions. As shown in the table below, revenue varied slightly month to month, with March showing the strongest results overall. The East region led revenue generation in both January and March, contributing $14,500 and $15,800, respectively. The West and South regions displayed stable revenue growth, while the North region showed steady performance with minimal fluctuations in expenses. This balanced performance across all regions reflects the effectiveness of our regional strategies and highlights opportunities for targeted improvements in cost management moving forward.

* Regional Revenue and Expenses Q1 2024 - $ USD *
| Month     | Revenue | Expenses | Region |
|-----------|---------|----------|--------|
| Jan 2024  | 14500   | 7500     | East   |
| Jan 2024  | 16000   | 8200     | West   |
| Jan 2024  | 15200   | 7800     | South  |
| Jan 2024  | 14800   | 7600     | North  |
| Feb 2024  | 13800   | 7200     | East   |
| Feb 2024  | 15500   | 8100     | West   |
| Feb 2024  | 14200   | 7400     | South  |
| Feb 2024  | 15000   | 7700     | North  |
| Mar 2024  | 15800   | 8300     | East   |
| Mar 2024  | 14700   | 7900     | West   |
| Mar 2024  | 15300   | 8000     | South  |
| Mar 2024  | 14900   | 7700     | North  |

### Output

#### Dimensions Reasoning
The first few rows show revenue and expense numbers for different regions. The first few columns show month, revenue and expenses respectively. Due to the consistent structure of the data in each column the columns are dimensions.

#### Dimensions

  "Month": ,
  "Revenue": [14500, 16000, 15200, 14800, 13800, 15500, 14200, 15000, 15800, 14700, 15300, 14900],
  "Expenses": [7500, 8200, 7800, 7600, 7200, 8100, 7400, 7700, 8300, 7900, 8000, 7700],
  "Region": ["East", "West", "South", "North", "East", "West", "South", "North", "East", "West", "South", "North"]


##### Month

Title: Month
Type: Contextual
Units: Month
Values: ["Jan 2024", "Jan 2024", "Jan 2024", "Jan 2024", "Feb 2024", "Feb 2024", "Feb 2024", "Feb 2024", "Mar 2024", "Mar 2024", "Mar 2024", "Mar 2024"]

##### Revenue

Title: Revenue
Type: Data
Units: $ USD
Values: [14500, 16000, 15200, 14800, 13800, 15500, 14200, 15000, 15800, 14700, 15300, 14900]
Description: The revenue of the business per region per month from Jan 2024 to March 2024 in $ USD.

##### Expenses

Title: Expenses
Type: Data
Units: $ USD
Values: [14500, 16000, 15200, 14800, 13800, 15500, 14200, 15000, 15800, 14700, 15300, 14900]
Description: The expenses of the business per region per month from Jan 2024 to Nov 2024 in $ USD.

##### Region

Title: Region
Type: Contextual
Units: Region
Values: ["East", "West", "South", "North", "East", "West", "South", "North", "East", "West", "South", "North"]
`.trim(),
        },
        {
          role: "user",
          content: `
File name: ${filename}

Entire page content:
${pageText}

Table of Interest:
${tableMarkdown}

# IMPORTANT:
 - Output EXACTLY one \`dimension\` PER dimension in the "Table of Interest".
`.trim(),
        },
      ],
      temperature: 0,
    },
  );

  return pdfAnalysis;
}

export const aiPdfSectionSchema = z.object({
  type: z.enum(["Text", "Text Could Be Tabular", "Metadata", "Table"]),
  text: z.string(),
});

const aiSectionPdfPageResultSchema = z.object({
  sections: z.array(
    z.object({
      type: z.enum(["Text", "Text Could Be Tabular", "Metadata", "Table"]),
      text: z.string(),
    }),
  ),
});

export async function sectionPDFPage({
  attribution,
  pageText,
}: {
  attribution: AICallAttribution;
  pageText: string;
}) {
  const response = await chatCompletionStructured(
    {
      name: "sectionPDFPage",
      zod: {
        schema: aiSectionPdfPageResultSchema,
        name: "aiSectionPdfPageResultSchema",
      },
      attribution,
    },
    {
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `
# Role

You are a data labeling assistant for a mergers and acquisitions firm. You need to break apart the PDF Markdonw provided to you below and separate it into sections.

## Details

 - Separate sections into Text, Metadata, and Tables
    - Text: Paragraphs and headers that represent text based data.
    - Metadata: Point form notes, headers, footers, addresses not in paragraph form.
    - Tables: Markdown tables including the table title if present.
    - Text Could Be Tabular: Text which is listed as key/value pairs. It could be put into a table without changing content.
 - Output the verbatim text from all sections of doc.
 - Output sections in the same order the doc is provided.
`.trim(),
        },
        {
          role: "user",
          content: pageText,
        },
      ],
      response_format: zodResponseFormat(
        aiSectionPdfPageResultSchema,
        "aiSectionPdfPageResultSchema",
      ),
      temperature: 0,
    },
  );

  return response.sections;
}

const PdfPageClassificationSchema = z.object({
  reasoning: z.string(),
  documentType: z.nativeEnum(DocumentType),
});

export async function classifyPdfPage(
  attribution: AICallAttribution,
  pageText: string,
  fileName: string,
) {
  const systemPrompt = `
  # Role
  You are an AI assistant who is an expert in mergers and acquisitions. You are specialized in analyzing different financial documents of a business which is for sale.

# Task
* Decide whether the sheet is a Profit & Loss (P&L)/Income Statement, Balance Sheet or Other Type of documents
  - P&L is a financial report that contains info related revenues, expenses, and net income etc over a specific period (e.g., monthly, quarterly, or annually). 
    a. A P&L or income statement should contain information about EBITDA or SDE (Seller Discretionary Earning), COGS, profits, net income etc
  - Balance Sheet is a financial statement that provides a snapshot of a company’s financial position at a specific point in time. It contains info related to Asset, Liabilities and Equity etc
  - If it is none of the above type, then it is "Other Type" of document.

#Input: 
## File Name: ${fileName}
## Page Content: 
${pageText}
  `.trim();

  const response = await chatCompletionStructured(
    {
      name: "classifyPdf",
      zod: {
        schema: PdfPageClassificationSchema,
        name: "PdfPageClassificationSchema",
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
      ],
      temperature: 0,
    },
  );
  return response;
}
