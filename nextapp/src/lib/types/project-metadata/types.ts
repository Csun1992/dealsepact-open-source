import { z } from "zod";
import { CrawlResultSchema } from "./metadata/raw-website";

export enum MetadataKey {
  BUSINESS_NAME = "BUSINESS_NAME",
  SUMMARY = "summary",
  RAW_WEBSITE = "raw_website",
}

export const MetadataKeySchema = z.nativeEnum(MetadataKey);

export const MetadataConfigs = {
  [MetadataKey.BUSINESS_NAME]: {
    schema: z.string(),
  },
  [MetadataKey.SUMMARY]: {
    schema: z.string(),
  },
  [MetadataKey.RAW_WEBSITE]: {
    schema: CrawlResultSchema,
  },
} as const;

export type MetadataResult<K extends MetadataKey> = z.infer<
  (typeof MetadataConfigs)[K]["schema"]
>;
