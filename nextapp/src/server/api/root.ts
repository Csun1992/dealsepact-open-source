import { fileRouter } from "~/server/api/routers/files";
import { createCallerFactory, createTRPCRouter } from "~/server/api/trpc";
import { logsRouter } from "./routers/log";
import { writerRouter } from "./routers/writer";
import { projectMetadataRouter } from "./routers/project-metadata/project-metadata-router";
import { paymentRouter } from "./routers/payment/payment-router";
import { userSettingRouter } from "./routers/user-setting/user-setting-router";
import { adminRouter } from "./routers/admin/router";
import { projectRouter } from "./routers/project/project-router";

/**
 * This is the primary router for your server.
 *
 * All routers added in /api/routers should be manually added here.
 */
export const appRouter = createTRPCRouter({
  file: fileRouter,
  project: projectRouter,
  writer: writerRouter,
  projectMetadata: projectMetadataRouter,
  userSetting: userSettingRouter,
  logs: logsRouter,
  payment: paymentRouter,
  admin: adminRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;

/**
 * Create a server-side caller for the tRPC API.
 * @example
 * const trpc = createCaller(createContext);
 * const res = await trpc.post.all();
 *       ^? Post[]
 */
export const createCaller = createCallerFactory(appRouter);
