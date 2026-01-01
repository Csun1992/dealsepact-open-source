import { prisma } from "~/server/db";
import {
  chatCompletionStructured,
  type AICallAttribution,
} from "../ai-calls/ai-call-utils";
import { pdfTableAnalysisSchema } from "../ai-calls/file-post-processing-ai-calls";
import { z } from "zod";
import { DocumentType } from "~/lib/types/default-outline";

const PdfDocSchema = z.object({
  pageSections: z.array(
    z.object({ tableAnalysis: pdfTableAnalysisSchema.optional() }),
  ), // Only validate `tableAnalysis`
});

const ExcelDocSchema = z.object({
  sheetName: z.string(),
  sheetAnalysis: z.object({
    tables: z.array(
      z.object({
        table: z.object({
          dimensions: z.array(z.object({ description: z.string() })),
        }),
      }),
    ),
    metadata: z.array(z.object({ summary: z.string() })),
  }),
});

const BestStatementSchema = z.object({
  reasoning: z.string(),
  id: z.number(),
});
export async function selectBestIncomeStatement(
  attribution: AICallAttribution,
  documentType: DocumentType.INCOME_STATEMENT | DocumentType.BALANCE_SHEET,
  year: number | string,
) {
  const documentTypeInPrompt =
    documentType === DocumentType.INCOME_STATEMENT
      ? "income statement"
      : "balance sheet";
  const documentContentRequirement =
    documentType === DocumentType.INCOME_STATEMENT
      ? "Adjust EBITDA/Seller's Discretionary Earnings (SDE), COGS, Expenses, Profit"
      : "Assets, Liabilities and Equities";
  const statements = await prisma.documentText.findMany({
    where: {
      project_id: attribution.project.id,
      document_type: documentType,
      type: { in: ["PDF_PAGE", "EXCEL_SHEET_SUMMARY"] },
    },
    include: { file: true },
  });
  if (statements.length === 0) {
    return null;
  }
  if (statements.length === 1) {
    return statements[0]!.id;
  }
  const pdfDocs = statements
    .filter((statement) => statement.type === "PDF_PAGE")
    .map((statement) => ({
      file_id: statement.file_id,
      file_name: statement.file.name,
      id: statement.id,
      page_number: statement.page_number,
      summary: PdfDocSchema.parse(statement.data),
    }))
    .map(
      (item) => `#### ID: ${item.id}
      - File Name: ${item.file_name}
    ${item.summary.pageSections
      .map((item) =>
        item.tableAnalysis
          ? item.tableAnalysis.dimensions
              .map(
                (item) => `-Title: ${item.title}
      - Description: ${item.description}
      - Units: ${item.units}
      - Values: ${item.values.join("\n")}`,
              )
              .join("\n")
          : "",
      )
      .join("\n")}
    `,
    )
    .join("\n");
  const excelDocs = statements
    .filter((statement) => statement.type === "EXCEL_SHEET_SUMMARY")
    .map((statement) => ({
      file_id: statement.file_id,
      file_name: statement.file.name,
      id: statement.id,
      page_number: statement.page_number,
      summary: ExcelDocSchema.parse(statement.data),
    }))
    .map(
      (statement) => `#### ID: ${statement.id}
    - File Name: ${statement.file_name}
    - Sheet Name: ${statement.summary.sheetName}
    - Table Descriptions: ${statement.summary.sheetAnalysis.tables.map((table) => table.table.dimensions.map((dimension) => dimension.description).join("\n")).join("\n")}
    - Meta data: ${statement.summary.sheetAnalysis.metadata.map((m) => m.summary).join("\n")}`,
    )
    .join("\n");
  const systemPrompt = `
  You are an experienced financial analyst working on an M&A deal, you are presented with multiple selections of ${documentTypeInPrompt}s. 
  You need to pick the ${documentTypeInPrompt} from multiple candidates to be used in the Financial Overview section of the Confidential Information Memorandum (CIM). 

  # Input:
  * A list of PDF and Excel markdown files with the names for each file and sheet.
  * The summary and description for the content in each file
  
  # The criteria for picking the best ${documentTypeInPrompt} ranked by importance from most to least:
  * It contains the metrics related to ${documentContentRequirement}
  * It contains data for the year ${year}
  * It contains multiple years of annual data in addition to the data in ${year}
  * Choose the file that contains annual granularity data if available. If not, proceed with quarterly data; if quarterly is also unavailable, then opt for monthly data.  
  * Prefer the ${documentTypeInPrompt} that are **NOT** from tax return. But the only document related to ${documentTypeInPrompt} is tax return based, then you may use it as the last resort.
  
  # Instructions to follow:
  * Read and Summarize Each File. Briefly note:
    - Which years of data are included.
    - Granularity (annual, quarterly, monthly or a mix of them) of the data.
    - Key metrics present (especially any related to ${documentContentRequirement}).
    - Whether it appears to be from a tax return (based on the filename, notes, or content).  
  * Restate the Selection Criteria. Make sure to list the criteria above again, to confirm how you will decide.
  * Compare and Contrast Each File
    - State pros and cons of each file regarding the criteria (metrics, years, granularity, and tax-return source).
    - Explain why a given file might be chosen or ruled out.  
  * Make the final recommendation and output the ID of the best statement based on your analysis
  
  # Input: 
  ${pdfDocs}
  ${excelDocs}
  `;

  const response = await chatCompletionStructured(
    {
      name: "bestStatementSelection",
      zod: {
        schema: BestStatementSchema,
        name: "BestStatementSchema",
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
  return response.id;
}
