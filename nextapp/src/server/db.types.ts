import type { Answer, Project } from "@prisma/client";
import type { z } from "zod";
import type { AnswerSchema } from "./api/types/ai-qa.types";

export interface ProjectWithFileCount extends Project {
  _count: { file: number };
}

export type AnswerTyped = Omit<Answer, "value"> & {
  value: z.infer<typeof AnswerSchema>;
};

export type NoAnswerTyped = Omit<Answer, "value"> & {
  value: null;
};
