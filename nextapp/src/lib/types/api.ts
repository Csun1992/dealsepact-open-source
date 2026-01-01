import { FileSchema, ImageSchema, ProjectSchema } from "prisma/generated/zod";
import { z } from "zod";

export const ContextualUploadInputSchema = z.object({
  projectId: z.number(),
  mimeType: z.string(),
  image: z.object({
    width: z.number(),
    height: z.number(),
  }),
  usage: z.enum(["footer-logo"]),
});

export const ContextualUploadResponseSchema = z.object({
  file: FileSchema,
  image: ImageSchema,
  project: ProjectSchema,
});
