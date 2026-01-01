import {
  ChartWithPlaceholdersSchema,
  PlotSchemaWithPlaceholders,
  TableSchemaWithPlaceholders,
  TableV2SchemaWithPlaceholders,
} from "../agent";
import { FormatSchema } from "../default-outline";
import { GenDocSectionStructuredContentSubsectionContentSchema } from "../gen-doc-section";
import {
  ContentSlideLayout,
  CoverSlideLayout,
  DisclaimerSlideLayout,
  ExportableImageSchema,
  ExportableParallelogramSchema,
  ExportableTextSchema,
  ExportableTextV2Schema,
  ExportPptxSchema,
  ExportThemeNameSchema,
  ExportThemeSchema,
  FontWeightSchema,
  SlideLayoutSchema,
  TextAlignmentSchema,
  ThemeFontSchema,
} from "./export.types";

const syncSchemas = {
  ExportPptxSchema: {
    schema: ExportPptxSchema,
    definitions: {
      // Theme
      ExportThemeSchema,
      ThemeFontSchema,
      ExportThemeNameSchema,

      // Slide layouts
      ContentSlideLayout,
      CoverSlideLayout,
      DisclaimerSlideLayout,
      SlideLayoutSchema,

      // Text
      ExportableTextV2Schema,
      FontWeightSchema,
      TextAlignmentSchema,

      // Other content
      ExportableTextSchema,
      ExportableParallelogramSchema,
      ExportableImageSchema,

      // GenDocSection content
      GenDocSectionStructuredContentSubsectionContentSchema,
      FormatSchema,
      ChartWithPlaceholdersSchema,
      PlotSchemaWithPlaceholders,
      TableSchemaWithPlaceholders,
      TableV2SchemaWithPlaceholders,
    },
  },
} as const;

export default syncSchemas;
