import type PgBoss from "pg-boss";
import { type SendOptions } from "pg-boss";
import type { z, ZodTypeAny } from "zod";

export type PgBossJob<T extends ZodTypeAny> = {
  name: string;
  dataType: T;
  handler: (jobData: z.infer<T>, job: PgBoss.Job<T>) => Promise<void>;
  postCompletionHandler?: (jobData: z.infer<T>) => Promise<void>;
  workOptions: PgBoss.WorkOptions;
  sendOptions: SendOptions;
};
