import { type Prisma, PrismaClient } from "@prisma/client";

import { env } from "~/env";

const DEVELOPMENT_LOG_LEVELS:
  | (Prisma.LogLevel | Prisma.LogDefinition)[]
  | undefined = [
  // "query",
  "error",
  "warn",
];
const PROD_LOG_LEVELS: (Prisma.LogLevel | Prisma.LogDefinition)[] | undefined =
  ["error"];
const createPrismaClient = () =>
  new PrismaClient({
    log:
      env.NODE_ENV === "development" ? DEVELOPMENT_LOG_LEVELS : PROD_LOG_LEVELS,
  });

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createPrismaClient> | undefined;
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
