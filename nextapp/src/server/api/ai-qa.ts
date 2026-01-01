import { getExcelSourceFromTextChunk } from "./routers/files";
import { MIME_TYPES, PDF_QA_FILE_TYPE } from "~/lib/utils/mime-types";
import { WorkbookSession } from "~/server/workbook-session";
import {
  getPDFFileAnswer,
  doubleCheckPDFFileAnswer,
  type pdfQuestionAnswerSchema,
  formatAnswerToMinimalTable,
} from "~/server/api/ai-calls";
import { assertUnreachable, invariant } from "~/lib/utils/utils";
import { z } from "zod";
import ArrayUtil, { notNull } from "~/lib/utils/array-util";
import {
  type AICallAttribution,
  chatCompletionStructured,
  cleanQualitativeAnswer,
} from "./ai-calls/ai-call-utils";
import { convertToPaddedMarkdownTable } from "~/lib/utils/workbook";
import Logger from "../utils/logger";
import {
  type ExcelNoFormulaAnswer,
  type Answer,
  type PdfAnswer,
  type StandardizedAnswer,
  type VectorSearchFilesOutput,
} from "~/server/api/types/ai-qa.types";
import {
  areAnswersTheSame,
  doubleCheckExcelAnswerNoFormula,
  formatExcelQuestionNoFormulaAnswer,
  getExcelWorksheetAnswerNoFormula,
} from "./ai-calls/excel-answer-ai-calls";
import { prisma } from "../db";

export function formatPdfAiAnswer(
  aiAnswer: z.infer<typeof pdfQuestionAnswerSchema>,
) {
  const isIncomeStatementOrNot = aiAnswer.isIncomeStatement
    ? "Note: This answer is based on an income statement"
    : "";
  if (
    aiAnswer.answerType === "Single Value" ||
    aiAnswer.answerType === "Text"
  ) {
    const result = `
${aiAnswer.answerAsASentence}

${isIncomeStatementOrNot}
    `.trim();
    return result;
  }
  const numericalAnswer = aiAnswer.numericalAnswer;
  if (numericalAnswer == null) {
    const result = `
${aiAnswer.answerAsASentence}

${isIncomeStatementOrNot}
    `.trim();
    return result;
  }
  const markdownTable = convertToPaddedMarkdownTable([
    numericalAnswer.map((a) => a.label),
    numericalAnswer.map((a) => a.value),
  ]);
  return `
${aiAnswer.answerAsASentence}
${markdownTable}

${isIncomeStatementOrNot}
`.trim();
}

export async function getExcelAnswers(
  attribution: AICallAttribution,
  searchResult: VectorSearchFilesOutput,
  query: string,
): Promise<ExcelNoFormulaAnswer[]> {
  const excelOnlySearchResult = searchResult.filter(
    ({ file, documentText, chunk }) =>
      file.mime_type === MIME_TYPES.APPLICATION.OOXML_EXCEL &&
      getExcelSourceFromTextChunk(chunk, documentText)?.sheetName != null,
  );
  const answers = await Promise.all(
    excelOnlySearchResult.map(async (excelChunk) => {
      const { file, documentText, chunk } = excelChunk;
      const source = getExcelSourceFromTextChunk(chunk, documentText);
      invariant(
        source != null,
        "Logic which found this chunk only found Excel files with non null source",
      );
      const wbSession = await WorkbookSession.open(file);
      const worksheet = wbSession.workbook.getWorksheet(source.sheetName);
      if (worksheet == null) {
        throw new Error("Unexpected null worksheet");
      }
      const initialAnswer = await getExcelWorksheetAnswerNoFormula({
        attribution,
        filename: file.name,
        worksheet,
        question: query,
      });

      if (initialAnswer.answerType === "No Answer") {
        return null;
      }

      if (initialAnswer.answerType === "Text") {
        const cleanedAnswer = await cleanQualitativeAnswer(
          initialAnswer.answerAsASentence,
          initialAnswer.rephrasedQuestion,
          attribution,
        );
        if (cleanedAnswer === "") {
          return null;
        }
        const textStandardAnswer = {
          type: initialAnswer.answerType,
          answer: cleanedAnswer,
        };
        const cleanedAnswerObj = {
          ...initialAnswer,
          answerAsASentence: cleanedAnswer,
        };
        const textAnswer: ExcelNoFormulaAnswer = {
          evaluator: "excel-no-formula",
          aiAnswer: cleanedAnswerObj,
          answer: textStandardAnswer,
          answerAsASentence: cleanedAnswer,
          reasoning: initialAnswer.reasoning,
          answerType: initialAnswer.answerType,
          rephrasedQuestion: initialAnswer.rephrasedQuestion,
          source: {
            fileId: file.id,
            pageNumber: documentText?.page_number ?? null,
            documentTextId: documentText?.id ?? null,
            chunkId: chunk.id,
          },
        };
        return textAnswer;
      }

      const { rephrasedQuestion } = initialAnswer;
      const previousAnswers = [initialAnswer];
      const MAX_DOUBLE_CHECKS = 2;
      for (
        let numDoubleChecks = 0;
        numDoubleChecks < MAX_DOUBLE_CHECKS &&
        (numDoubleChecks === 0 ||
          !areAnswersTheSame(previousAnswers.at(-1)!, previousAnswers.at(-2)!));
        numDoubleChecks += 1
      ) {
        const loopAnswer = await doubleCheckExcelAnswerNoFormula({
          attribution,
          previousAnswers,
          filename: file.name,
          worksheet,
          question: rephrasedQuestion,
        });

        previousAnswers.push(loopAnswer);
      }

      const finalAnswer = previousAnswers.at(-1)!;
      let standardizedAnswer: StandardizedAnswer;
      if (finalAnswer.answerType === "Single Value") {
        const singleValueEvaluated = finalAnswer.numericalAnswer?.at(0)?.value;
        if (singleValueEvaluated == null) {
          Logger.error("excel-no-formula-single-value-invalid-output", {
            data: {
              attribution,
              finalAnswer,
              fileId: file.id,
            },
          });
          return null;
        }
        standardizedAnswer = {
          type: finalAnswer.answerType,
          answer: singleValueEvaluated,
        };
      } else if (finalAnswer.answerType === "Multiple Values") {
        if (finalAnswer.numericalAnswer == null) {
          Logger.error("excel-no-formula-multiple-value-invalid-output", {
            data: {
              attribution,
              finalAnswer,
              fileId: file.id,
            },
          });
          return null;
        }
        standardizedAnswer = {
          type: finalAnswer.answerType,
          answer: finalAnswer.numericalAnswer,
        };
      } else {
        Logger.error("excel-no-formula-invalid-or-missing-answer-type", {
          data: {
            attribution,
            finalAnswer,
            fileId: file.id,
          },
        });
        return null;
      }
      const excelAnswer: ExcelNoFormulaAnswer = {
        evaluator: "excel-no-formula",
        aiAnswer: finalAnswer,
        answer: standardizedAnswer,
        answerAsASentence: finalAnswer.answerAsASentence,
        reasoning: finalAnswer.reasoning,
        answerType: finalAnswer.answerType,
        // answerAsASentence,
        rephrasedQuestion: finalAnswer.rephrasedQuestion,
        source: {
          fileId: file.id,
          pageNumber: documentText?.page_number ?? null,
          documentTextId: documentText?.id ?? null,
          chunkId: chunk.id,
        },
      };
      return excelAnswer;
    }),
  );
  return ArrayUtil.filterNulls(answers);
}

export async function getPdfAnswers(
  attribution: AICallAttribution,
  searchResult: VectorSearchFilesOutput,
  query: string,
): Promise<PdfAnswer[]> {
  const pdfOnlySearchResult = searchResult.filter(
    ({ file, documentText }) =>
      PDF_QA_FILE_TYPE.includes(file.mime_type) && documentText?.text != null,
  );

  const pdfAnswers = await Promise.all(
    pdfOnlySearchResult.map(async (pdfChunk) => {
      const { file, documentText, chunk } = pdfChunk;
      let pdfText = documentText?.text;
      const pageNumber = documentText?.page_number;
      const tableStartPageNumber = documentText?.table_start_page_number;
      if (
        tableStartPageNumber &&
        pageNumber &&
        tableStartPageNumber !== pageNumber &&
        tableStartPageNumber > 0
      ) {
        const documentTextTableHeaderPage = await prisma.documentText.findFirst(
          {
            where: {
              page_number: tableStartPageNumber,
              project_id: attribution.project.id,
              file_id: documentText.file_id,
            },
          },
        );
        pdfText = `${documentTextTableHeaderPage?.text}\nTable (Continued Below)\n${pdfText}`;
      }

      invariant(
        pdfText != null,
        "Logic which found this chunk only found PDFs with non null document text",
      );
      const answer = await getPDFFileAnswer(
        attribution,
        file.name,
        pdfText,
        query,
      );

      if (answer.answerType === "No Answer") {
        return null;
      }

      if (answer.answerType === "Text") {
        const cleanedAnswer = await cleanQualitativeAnswer(
          answer.answerAsASentence,
          answer.rephrasedQuestion,
          attribution,
        );
        if (cleanedAnswer === "") {
          return null;
        }

        const standardizedAnswer: StandardizedAnswer = {
          type: "Text",
          answer: cleanedAnswer,
        };
        const cleanedAnswerObject = {
          ...answer,
          answerAsASentence: cleanedAnswer,
        };
        const pdfAnswer: PdfAnswer = {
          evaluator: "pdf",
          aiAnswer: cleanedAnswerObject,
          answer: standardizedAnswer,
          answerAsASentence: cleanedAnswer,
          reasoning: answer.reasoning,
          answerType: answer.answerType,
          rephrasedQuestion: answer?.rephrasedQuestion,
          source: {
            fileId: file.id,
            pageNumber: documentText?.page_number ?? null,
            documentTextId: documentText?.id ?? null,
            chunkId: chunk.id,
          },
        };
        return pdfAnswer;
      }

      const contain_revenue_cost = answer.contain_revenue_cost;
      const is_positive_value = answer.is_not_negative;
      const is_operational_metric = answer.is_operational_metric;
      const is_gross_revenue_positive = answer.is_gross_revenue_not_negative;
      const is_total_cost_positive = answer.is_total_cost_not_negative;
      const category = answer.category;

      const flipSign =
        contain_revenue_cost &&
        ((is_operational_metric && !is_positive_value) ||
          (!is_operational_metric &&
            !is_gross_revenue_positive &&
            (category === "revenue" || category === "profitability")) ||
          (!is_operational_metric &&
            !is_total_cost_positive &&
            category === "cost"));
      if (flipSign) {
        const answerDoubleCheck = await doubleCheckPDFFileAnswer(
          attribution,
          formatPdfAiAnswer(answer),
        );

        answer.answerAsASentence = answerDoubleCheck.answerAsASentence;
        answer.numericalAnswer = answerDoubleCheck.numericalAnswer;
      }

      let standardizedAnswer: StandardizedAnswer;
      if (answer.answerType === "Single Value") {
        const singleValueNumericalAnswer = answer.numericalAnswer?.at(0);
        if (
          answer.numericalAnswer == null ||
          answer.numericalAnswer.length !== 1 ||
          singleValueNumericalAnswer == null
        ) {
          Logger.error("pdf-answer-single-value-missing-value", {
            data: {
              answer,
              fileId: file.id,
              attribution,
            },
          });
          return null;
        }
        standardizedAnswer = {
          type: "Single Value",
          answer: singleValueNumericalAnswer.value,
        };
      } else if (answer.answerType === "Multiple Values") {
        if (
          answer.numericalAnswer == null ||
          answer.numericalAnswer.length <= 1
        ) {
          Logger.error("pdf-answer-multiple-values-missing-values", {
            data: {
              answer,
              fileId: file.id,
              attribution,
            },
          });
          return null;
        }
        standardizedAnswer = {
          type: answer.answerType,
          answer: answer.numericalAnswer,
        };
      } else {
        return null;
      }
      const pdfAnswer: PdfAnswer = {
        evaluator: "pdf",
        aiAnswer: answer,
        answer: standardizedAnswer,
        answerAsASentence: answer.answerAsASentence,
        reasoning: answer.reasoning,
        answerType: answer.answerType,
        rephrasedQuestion: answer?.rephrasedQuestion,
        source: {
          fileId: file.id,
          pageNumber: documentText?.page_number ?? null,
          documentTextId: documentText?.id ?? null,
          chunkId: chunk.id,
        },
      };
      return pdfAnswer;
    }),
  );
  return pdfAnswers.filter(notNull);
}

const responseForBestAnswerSchema = z.object({
  reasoning: z.string(),
  index: z.number(),
});

export function formatFinalAnswer(answer: Answer): string {
  if (answer.evaluator === "pdf") {
    return formatPdfAiAnswer(answer.aiAnswer);
  } else if (answer.evaluator === "excel-no-formula") {
    return formatExcelQuestionNoFormulaAnswer(answer.aiAnswer);
  } else if (answer.evaluator === "excel") {
    return formatAnswerToMinimalTable(answer);
  } else if (answer.evaluator === "no-ai") {
    return answer.answerAsASentence;
  }
  assertUnreachable(answer);
}

export async function getFinalAnswer(
  attribution: AICallAttribution,
  searchResult: VectorSearchFilesOutput,
  query: string,
) {
  const [excelAnswers, pdfAnswers] = await Promise.all([
    getExcelAnswers(attribution, searchResult, query),
    getPdfAnswers(attribution, searchResult, query),
  ]);

  const allAnswers = [...excelAnswers, ...pdfAnswers];
  if (allAnswers.length === 0) {
    return null;
  }
  const documentNumber = allAnswers.length;

  let infoForEvaluation = "";
  for (const [index, answer] of allAnswers.entries()) {
    const reasoning = answer.reasoning;
    const rephraseQuestion = answer.rephrasedQuestion;
    const answerInfo = `# Answer ID: ${index}
Answer:
${formatFinalAnswer(answer)}

Answer Type: ${answer.answerType}

Rephrased Question:
${rephraseQuestion}

Reasoning:
${reasoning}\n`;
    infoForEvaluation += answerInfo;
  }

  const responsePrompt = `
    You are given both the Answer, Answer Type and Reasoning of an Answer to a question based on ${documentNumber} different documents separately. The Answer may not answer the original question exactly and perfectly, so a we rephrased question so that the answer provided answers the rephrased question perfectly.
    Your task is to rank them based on relevance to the given original question. For each document, output the ID of the most relevant document (the one ranked first). 
    Answers with answer type "No Answer" is automatically disqualified.
    Follow the instructions below.

    ## Instructions to follow
      * First determine whehter the **original question** is a qualitative question (a question that seeks descriptive information. It focuses on qualities, characteristics, or reasoning) or quantitative question (A question that seeks numerical or measurable data. It focuses on quantities, metrics, or statistics.). 
        - Examples of a qualitative question: "What is the business model of the company?", "How does the compnay handle its marketing channels", "Why owners want to sell the business"
        - Example of a quantitative question: "How many customers does the company have?", "What is the last years EBITDA?"
      * Use the crtieria for qualitative question or quantitative question given below respectively to pick the best answer

    ## For Quantitative questions and answers that is about financial or operation data:
      * Mandatory Condition
        - The metrics in the answer is the most relevant to the metrics asked in the query. Even though the metric is not the same as queried metric but has to have some relevance.
        - Note the metrics do not have to be exactly what the original question asked, but it has to have some relevance. 
        - For example, if "Total Cost" is asked, the answer with "Total Operational Cost" is still valid, but "Revenue" will be invalid
        - Rank the answers based on how relevant the metrics in the answer is to the original question. For example, if "EBITDA" is asked, both "revenue" and "net profit margin" are valid answer, but "net profit margin" is preferred since it measure the profitability like EBITDA.

      *Ranking Condition: allow fuzziness for these conditions
        - The timeframe in the answer is closest in question. For similar timeframes, more recent data are much preferred. 
        - The granularity of data in the answer is closest to the query. 

      *Tie breaker
        If and only if multiple answers match the metrics, timeframes, and granularity requirements of the question equally:
          - Use the answer that is sourced from the Income Statement.
          - This is only a tie breaker, timeframe, metrics relevance and granularity are the most important conditions to consider

      * For quantitative question, all answer types including "Text", "Multiple Values" and "Single Value" are valid candidate.

      * If multiple quantitative answers are relevant to the original answer and are equally valid, output the first valid answer's index

    ## For Qualitative questions and answers:
      * The answer need to be relevant to the **original question** based on the document.
      * For qualitative questions, only answer of type "Text" is valid answer type. Avoid considering "Multiple Values" or "Single Value" type answer.
      * If none of the answers fits the criteria then output -1 as index.

    ## Output Requirements:
      * The reason why you think a specific answer and documents are the best or no answer is valid.
      * index: Output the ID of the most relevant document. If none of the answers can directly answer the original or rephrased quesiton, output -1.

    Question: "${query}"

    Answers and reasonings:
    ${infoForEvaluation}

    Output:
    `.trim();
  const selection = await chatCompletionStructured(
    {
      name: "selectBestAnswer",
      zod: {
        schema: responseForBestAnswerSchema,
        name: "ResponseForBestAnswer",
      },
      attribution,
    },
    {
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: responsePrompt,
        },
      ],
      temperature: 0,
    },
  );
  const index = selection.index;
  if (index === -1) {
    return null;
  }
  const answer = allAnswers[index];
  return answer ?? null;
}
