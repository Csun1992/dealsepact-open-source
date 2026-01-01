import { type vectorSearchFiles } from "../routers/files";
import {
  excelQuestionAnswerDoubleCheckSchema,
  pdfQuestionAnswerSchema,
  AnswerTypeSchema,
} from "~/server/api/ai-calls";
import { z } from "zod";
import { TextChunkTypeSchema } from "prisma/generated/zod";
import { ExcelAnswerEvaluationResultSchema } from "./excel.types";
import { excelQuestionNoFormulaAnswer } from "../ai-calls/excel-answer-ai-calls";
import { ensureSatisfies } from "~/lib/utils/utils";

export type VectorSearchFilesOutput = Awaited<
  ReturnType<typeof vectorSearchFiles>
>;

export const vectorSearchTextChunkSchema = z.object({
  id: z.number(),
  text: z.string(),
  type: TextChunkTypeSchema,
  file_id: z.number(),
  document_text_id: z.number().or(z.null()),
  page_number: z.number().or(z.null()),
  sheetname: z.string().nullable().optional(),
  mime_type: z.string(),
  rank_number: z.number(),
  distance: z.number(),
});

const AnswerSourceLegacySchema = z.object({
  file: z.object({
    id: z.number().int(),
  }),
  documentText: z
    .object({
      id: z.number().int(),
      page_number: z.number().int(),
    })
    .nullable(),
  chunk: vectorSearchTextChunkSchema,
});

const AnswerSourceSchema2 = z.object({
  fileId: z.number(),
  pageNumber: z.number().nullable(),
  documentTextId: z.number().nullable(),
  chunkId: z.number().nullable(),
});

export const AnswerSourceSchema = z.preprocess((data) => {
  if (typeof data == "object" && data != null && "file" in data) {
    const legacyParsed = AnswerSourceLegacySchema.parse(data);
    return ensureSatisfies<z.infer<typeof AnswerSourceSchema2>>({
      fileId: legacyParsed.file.id,
      pageNumber: legacyParsed.documentText?.page_number ?? null,
      documentTextId: legacyParsed.documentText?.id ?? null,
      chunkId: legacyParsed.chunk.id,
    });
  }
  return data;
}, AnswerSourceSchema2);
export type AnswerSource = z.infer<typeof AnswerSourceSchema>;

export const TextAnswerSchema = z.object({
  type: z.literal("Text"),
  answer: z.string(),
});
export type TextAnswer = z.infer<typeof TextAnswerSchema>;

export const SingleValueAnswerSchema = z.object({
  type: z.literal("Single Value"),
  answer: z.union([z.string(), z.number(), z.boolean(), z.date()]),
});
export type SingleValueAnswer = z.infer<typeof SingleValueAnswerSchema>;

export const MultipleValuesAnswerSchema = z.object({
  type: z.literal("Multiple Values"),
  answer: z.array(
    z.object({
      label: z.string(),
      value: z.union([z.string(), z.number(), z.boolean(), z.date(), z.null()]),
    }),
  ),
});
export type MultipleValuesAnswer = z.infer<typeof MultipleValuesAnswerSchema>;

export const StandardizedAnswerSchema = z.union([
  TextAnswerSchema,
  SingleValueAnswerSchema,
  MultipleValuesAnswerSchema,
]);
export type StandardizedAnswer = z.infer<typeof StandardizedAnswerSchema>;

export const AnswerBaseSchema = z.object({
  answerType: AnswerTypeSchema,
  answer: StandardizedAnswerSchema,
  answerAsASentence: z.string(),
  rephrasedQuestion: z.string(),
  reasoning: z.string(),
  source: AnswerSourceSchema,
});
export type AnswerBase = z.infer<typeof AnswerBaseSchema>;

export const ExcelAnswerSchema = AnswerBaseSchema.extend({
  evaluator: z.literal("excel"),
  aiAnswer: excelQuestionAnswerDoubleCheckSchema,
  evaluationResult: ExcelAnswerEvaluationResultSchema,
});
export type ExcelAnswer = z.infer<typeof ExcelAnswerSchema>;

export const ExcelNoFormulaAnswerSchema = AnswerBaseSchema.extend({
  evaluator: z.literal("excel-no-formula"),
  aiAnswer: excelQuestionNoFormulaAnswer,
});
export type ExcelNoFormulaAnswer = z.infer<typeof ExcelNoFormulaAnswerSchema>;

export const PdfAnswerSchema = AnswerBaseSchema.extend({
  evaluator: z.literal("pdf"),
  aiAnswer: pdfQuestionAnswerSchema,
});
export type PdfAnswer = z.infer<typeof PdfAnswerSchema>;

export const NoAiAnswerSchema = AnswerBaseSchema.extend({
  evaluator: z.literal("no-ai"),
});

export const AnswerSchema = z.union([
  NoAiAnswerSchema,
  PdfAnswerSchema,
  ExcelAnswerSchema,
  ExcelNoFormulaAnswerSchema,
]);

export type Answer = z.infer<typeof AnswerSchema>;

export const QnAPairSchema = z.object({
  answer: AnswerSchema,
  question: z.string(),
  sourceID: z.number(),
});
export type QnAPair = z.infer<typeof QnAPairSchema>;
