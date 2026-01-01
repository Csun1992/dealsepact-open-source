import { z } from "zod";
import { EventLogDataSchema } from "~/lib/utils/logger-util";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { prisma } from "~/server/db";

export const logsRouter = createTRPCRouter({
  log: publicProcedure
    .input(z.object({ logs: z.array(EventLogDataSchema) }))
    .mutation(async ({ ctx, input }) => {
      const { logs } = input;
      await prisma.logEvent.createMany({
        data: logs.map((log) => ({
          event_type: log.eventKey,
          message: log.message,
          data: JSON.stringify(log.data),
          user_id: ctx?.session?.user?.id,
          event_time: log.eventTime,
        })),
      });
    }),
});
