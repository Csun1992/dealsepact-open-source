import { AsyncLocalStorage } from "async_hooks";
import { ProjectSchema, UserSchema } from "prisma/generated/zod";
import { z } from "zod";

const AsyncLocalStorageContextSchema = z.object({
  user: UserSchema,
  project: ProjectSchema,
});
export type AsyncLocalStorageContext = z.infer<
  typeof AsyncLocalStorageContextSchema
>;

const asyncLocalStorage = new AsyncLocalStorage();

export async function runWithAsyncLocalStorageContext(
  context: AsyncLocalStorageContext,
  handler: () => Promise<void>,
) {
  await asyncLocalStorage.run(context, handler);
}

export function getAsyncLocalStorageContext(): AsyncLocalStorageContext {
  return AsyncLocalStorageContextSchema.parse(asyncLocalStorage.getStore());
}
