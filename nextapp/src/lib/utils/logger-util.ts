import { type InputJsonValue } from "@prisma/client/runtime/library";
import { z } from "zod";
import { type AICallAttribution } from "~/server/api/ai-calls/ai-call-utils";

export interface ErrorLogData {
  error?: unknown;
  data?:
    | {
        attribution?: AICallAttribution;
      }
    | Record<string, InputJsonValue | null>
    | null;
}

export const InputJsonValueSchema: z.ZodType<unknown> = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.null(),
  z.date(),
  z.array(z.lazy(() => InputJsonValueSchema)), // Recursive for arrays
  z.record(z.lazy(() => InputJsonValueSchema)), // Recursive for objects
]);

export const EventLogDataSchema = z.object({
  eventKey: z.string(),
  message: z.string().optional(),
  data: z.record(z.union([InputJsonValueSchema, z.null()])).optional(),
  eventTime: z
    .union([z.string(), z.date()])
    .transform((value) =>
      typeof value === "string" ? new Date(value) : value,
    ),
});

export type EventLogData = z.infer<typeof EventLogDataSchema>;

export function logArgsToLogString(...args: unknown[]) {
  return args
    .map((a) => {
      if (a == null || a instanceof Object || a instanceof Array) {
        return JSON.stringify(a, null, 2);
      }
      // eslint-disable-next-line @typescript-eslint/no-base-to-string
      return a.toString();
    })
    .join(" ");
}
