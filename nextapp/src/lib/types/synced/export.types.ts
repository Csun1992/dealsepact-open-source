import { z } from "zod";
import { GenDocSectionStructuredContentSubsectionContentSchema } from "../gen-doc-section";

export const SimpleRectSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
});
export type SimpleRect = z.infer<typeof SimpleRectSchema>;

export const ExportableTextSchema = z.object({
  text: z.string(),
  level: z.enum(["title", "subtitle", "text"]),
});

export const ThemeFontSchema = z.enum([
  "Garamond",
  "Aptos",
  "Lato",
  "Verdana",
  "Arial",
]);
export type ThemeFont = z.infer<typeof ThemeFontSchema>;

export function themeFontToCss(font: ThemeFont): string {
  return {
    Garamond: "'EB Garamond', Garamond, serif",
    Aptos: "'Aptos', Arial, sans-serif",
    Lato: "'Lato', Helvetica, sans-serif",
    Verdana: "Verdana, Geneva, sans-serif",
    Arial: "Arial, 'Helvetica Neue', Helvetica, sans-serif",
  }[font];
}

export const FontWeightSchema = z.enum(["normal", "bold"]);
export const TextAlignmentSchema = z.enum(["left", "center", "right"]);

export const ExportableTextV2Schema = z.object({
  text: z.string(),
  fontSize: z.number(),
  color: z.string(),
  font: ThemeFontSchema,
  fontWeight: FontWeightSchema,
  backgroundColor: z.string().optional(),
  padding: z
    .object({
      top: z.number(),
      right: z.number(),
      bottom: z.number(),
      left: z.number(),
    })
    .optional(),
  paragraphSpaceAfter: z.number().optional(),
  textAlignment: TextAlignmentSchema.optional(),
});

export const ExportableParallelogramSchema = z.object({
  skew: z.number(),
  left: z.boolean(),
  right: z.boolean(),
  color: z.string(),
});

const ObjectFitSchema = z.enum(["cover", "contain"]);

export const ExportableImageSchema = z.object({
  image_b64: z.string(),
  mime_type: z.string(),
  width_px: z.number(),
  height_px: z.number(),
  objectFit: ObjectFitSchema,
});

export const ExportableContent = z.union([
  GenDocSectionStructuredContentSubsectionContentSchema,
  ExportableTextSchema,
  ExportableTextV2Schema,
  ExportableParallelogramSchema,
  ExportableImageSchema,
]);

export const BackendConvertableProjectImage = z.object({
  // Backend can convert to a ExportableImageSchema
  backendConversionType: z.literal("convert-project-image"),
  imageId: z.string(),
  objectFit: ObjectFitSchema,
});

export const BackendConvertableAppImage = z.object({
  // Backend can convert to a ExportableImageSchema
  backendConversionType: z.literal("convert-app-image"),
  imagePath: z.string(),
  mimeType: z.string(),
  width: z.number(),
  height: z.number(),
  objectFit: ObjectFitSchema,
});

const BackendConvertableContent = z.discriminatedUnion(
  "backendConversionType",
  [BackendConvertableProjectImage, BackendConvertableAppImage],
);

export const FrontendExportableContent = ExportableContent.or(
  BackendConvertableContent,
);

export const ContentSlideLayout = z.object({
  slideType: z.literal("content"),
  slideNumber: z.number(),
});

export const CoverSlideLayout = z.object({
  slideType: z.literal("cover"),
  slideNumber: z.number(),
});

export const DisclaimerSlideLayout = z.object({
  slideType: z.literal("disclaimer"),
  slideNumber: z.number(),
});

export const SlideLayoutSchema = z.discriminatedUnion("slideType", [
  ContentSlideLayout,
  CoverSlideLayout,
  DisclaimerSlideLayout,
]);

export type SlideLayout = z.infer<typeof SlideLayoutSchema>;

export const ExportThemeNameSchema = z.enum(["gradient", "blocky"]);
export const ExportThemeLayoutSchema = z.enum(["4x3", "a4"]);

export const ExportThemeSchema = z.object({
  name: ExportThemeNameSchema,
  layout: ExportThemeLayoutSchema,
  colorPrimary: z.string(),
  colorSecondary: z.string(),
  colorText: z.string(),
  colorBackground: z.string(),
  fontHeaders: ThemeFontSchema,
  fontText: ThemeFontSchema,
  chartColors: z.array(z.string()),
});

export type ExportTheme = z.infer<typeof ExportThemeSchema>;

export const ExportPptxSchema = z.object({
  theme: ExportThemeSchema,
  exportSlides: z.array(
    z.object({
      slideLayout: SlideLayoutSchema,
      exportNodes: z.array(
        z.object({
          content: ExportableContent,
          rect: SimpleRectSchema,
        }),
      ),
    }),
  ),
  slideDimensions: z.object({
    width: z.number(),
    height: z.number(),
  }),
});

export const ExportPptxFrontendSchema = ExportPptxSchema.extend({
  exportSlides: z.array(
    z.object({
      slideLayout: SlideLayoutSchema,
      exportNodes: z.array(
        z.object({
          content: FrontendExportableContent,
          rect: SimpleRectSchema,
        }),
      ),
    }),
  ),
});
