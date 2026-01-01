import { z } from "zod";
import { FormatSchema } from "./default-outline";
import type { GenDocSection } from "@prisma/client";
import { ChartWithPlaceholdersSchema } from "./agent";

export const GenDocSectionSourceSchema = z.object({
  sourceID: z.number(),
  fileId: z.number(),
  pageNum: z.number().optional(),
});
export const GenDocSectionSourceFieldSchema = z.array(
  GenDocSectionSourceSchema,
);

export const GenDocSectionChartFieldSchema = z.array(
  ChartWithPlaceholdersSchema,
);

export const GenDocSectionStructuredContentSubsectionContentSchema = z.object({
  format: FormatSchema,
  chart: ChartWithPlaceholdersSchema.optional(),
  content: z.string(),
});

export const GenDocSectionStructuredContentSubsectionSchema = z.object({
  title: z.string().or(z.null()),
  contents: z.array(GenDocSectionStructuredContentSubsectionContentSchema),
});

export const GenDocSectionStructuredContentSchema = z.array(
  GenDocSectionStructuredContentSubsectionSchema,
);

const GenDocSectionStructuredContentFieldSchema =
  GenDocSectionStructuredContentSchema.or(z.null());

export interface GenDocSectionTypedFields extends GenDocSection {
  structured_content: z.infer<typeof GenDocSectionStructuredContentFieldSchema>;
  sources: z.infer<typeof GenDocSectionSourceFieldSchema>;
}

export function typeGenDocSectionFields(
  genDocSection: GenDocSection,
): GenDocSectionTypedFields {
  return {
    ...genDocSection,
    structured_content: GenDocSectionStructuredContentFieldSchema.parse(
      genDocSection.structured_content ?? null,
    ),
    sources: GenDocSectionSourceFieldSchema.parse(genDocSection.sources),
  };
}
