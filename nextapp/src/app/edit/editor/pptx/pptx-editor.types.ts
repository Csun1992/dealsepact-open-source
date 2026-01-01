import { type z } from "zod";
import {
  type GenDocSectionTypedFields,
  type GenDocSectionStructuredContentSubsectionSchema,
} from "~/lib/types/gen-doc-section";
import { type ThemeFont } from "~/lib/types/synced/export.types";

export type ThemeInfo = {
  colorPrimary: string;
  colorSecondary: string;
  colorText: string;
  colorBackground: string;
  fontHeaders: ThemeFont;
  fontText: ThemeFont;
  chartColors: string[];
};

type LayoutItemBase = {
  id: string;
  section: GenDocSectionTypedFields;
};

interface HeadingLayoutItem extends LayoutItemBase {
  type: "title";
  content: string;
}

interface SubsectionLayoutItem extends LayoutItemBase {
  type: "subsection";
  subsection: z.infer<typeof GenDocSectionStructuredContentSubsectionSchema>;
}

export type LayoutItem = HeadingLayoutItem | SubsectionLayoutItem;
