import { z } from "zod";

export const CrawlResultSingleURLResult = z.object({
  markdown: z.string(),
  metadata: z.object({
    title: z.string().optional(),
    sourceURL: z.string(),
  }),
});
export const CrawlResultSchema = z.object({
  data: z.array(CrawlResultSingleURLResult),
});
export type CrawlResultType = z.infer<typeof CrawlResultSchema>;
