import { type GenDocSection } from "@prisma/client";
import { type z } from "zod";
import { ChartWithPlaceholdersSchema } from "~/lib/types/agent";

export default class EditorDataStore {
  private static instance: EditorDataStore | null = null;
  private placeholderData: Map<
    number,
    Map<string, z.infer<typeof ChartWithPlaceholdersSchema>>
  >;

  private constructor() {
    this.placeholderData = new Map<
      number,
      Map<string, z.infer<typeof ChartWithPlaceholdersSchema>>
    >();
  }

  public static getInstance(): EditorDataStore {
    if (!EditorDataStore.instance) {
      EditorDataStore.instance = new EditorDataStore();
    }
    return EditorDataStore.instance;
  }

  public getPlaceholderData(
    genDocSectionId: number,
    placeholder: string,
  ): z.infer<typeof ChartWithPlaceholdersSchema> | null {
    return this.placeholderData.get(genDocSectionId)?.get(placeholder) ?? null;
  }

  public setGenDocSections(genDocSections: GenDocSection[]): void {
    // Clear existing data
    this.placeholderData.clear();

    for (const genDocSection of genDocSections) {
      const placeholderDataForSection = new Map<
        string,
        z.infer<typeof ChartWithPlaceholdersSchema>
      >();
      this.placeholderData.set(genDocSection.id, placeholderDataForSection);
      for (const chartUntyped of genDocSection.charts) {
        const parseResult = ChartWithPlaceholdersSchema.safeParse(chartUntyped);
        if (parseResult.success) {
          const chart = parseResult.data;
          const placeholderString = chart.placeholder.replace(
            /<chart>(.*?)<\/chart>/gs,
            "$1",
          );
          placeholderDataForSection.set(placeholderString, chart);
        }
      }
    }
  }
}
