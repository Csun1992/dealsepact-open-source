import { z } from "zod";

const DateParser = z.preprocess((val) => {
  if (typeof val === "string") {
    const asDate = new Date(val);
    if (!isNaN(asDate.getTime())) {
      return asDate;
    }
  }
  return val;
}, z.date());
export const ExcelCellValuePrimitiveSchema = z.union([
  DateParser,
  z.string(),
  z.number(),
  z.boolean(),
  z.null(),
]);

export type ExcelCellValuePrimitive = z.infer<
  typeof ExcelCellValuePrimitiveSchema
>;
export const ExcelCellValueSchema = z.object({
  value: ExcelCellValuePrimitiveSchema,
  text: z.string(),
  formula: z.union([z.string(), z.number()]),
});
export type ExcelCellValue = z.infer<typeof ExcelCellValueSchema>;

export const ExcelSingleValueSchema = z.object({
  type: z.literal("single-value"),
  value: ExcelCellValueSchema,
});
export type ExcelSingleValue = z.infer<typeof ExcelSingleValueSchema>;

type Excel1DRange = {
  type: "1d-range";
  value: ExcelCellValue[];
};
type Excel2DRange = {
  type: "2d-range";
  value: ExcelCellValue[][];
};
export type ExcelResult = ExcelSingleValue | Excel1DRange | Excel2DRange;

export const ExcelAnswerEvaluationResultSchema = z.array(
  z.object({
    formula: ExcelSingleValueSchema.or(z.null()),
    labelSource: z.array(ExcelSingleValueSchema.or(z.null())),
  }),
);
export type ExcelAnswerEvaluationResult = z.infer<
  typeof ExcelAnswerEvaluationResultSchema
>;
