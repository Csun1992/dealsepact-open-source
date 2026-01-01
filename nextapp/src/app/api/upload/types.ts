import { z } from "zod";

export const uploadFileQuerySchema = z.object({
  folderPath: z.string(),
  fileName: z.string(),
  projectIdString: z.string(),
  mimeType: z.string(),
  sizeBytes: z.string(),
});
