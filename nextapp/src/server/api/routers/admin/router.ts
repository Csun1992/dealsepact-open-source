import { z } from "zod";
import { createTRPCRouter, adminProcedure } from "../../trpc";
import { prisma } from "~/server/db";
import { type Prisma } from "@prisma/client";
import { SetUserSettingInputSchema } from "~/lib/types/user-setting/types";

export const adminRouter = createTRPCRouter({
  getLogs: adminProcedure
    .input(
      z.object({
        filters: z.object({
          userFilter: z.string(),
          eventTypeFilter: z.string(),
        }),
        skip: z.number(),
        take: z.number(),
      }),
    )
    .query(async ({ input }) => {
      const { userFilter, eventTypeFilter } = input.filters;
      console.log("getLogs", input);
      let userWhereFilter = {};
      if (userFilter.length > 0) {
        const userById = await prisma.user.findUnique({
          where: { id: userFilter },
        });
        const userByEmail = await prisma.user.findUnique({
          where: { email: userFilter },
        });
        const userId = userById?.id ?? userByEmail?.id;
        if (userId) {
          userWhereFilter = {
            user_id: userId,
          };
        }
      }
      const where: Prisma.LogEventFindManyArgs["where"] = {
        ...(userFilter.length === 0 ? {} : userWhereFilter),
        ...(eventTypeFilter.length === 0
          ? {}
          : { event_type: eventTypeFilter }),
      };
      const { skip, take } = input;
      const logs = await prisma.logEvent.findMany({
        where,
        orderBy: { event_time: "desc" },
        skip,
        take,
      });
      const count = await prisma.logEvent.count({
        where,
      });

      return { logs, count };
    }),
  setUserSetting: adminProcedure
    .input(z.object({ userId: z.string(), payload: SetUserSettingInputSchema }))
    .mutation(async ({ input }) => {
      const {
        userId,
        payload: { key, value },
      } = input;
      await prisma.userSetting.upsert({
        where: { user_id_key: { user_id: userId, key } },
        update: {
          value,
        },
        create: {
          user_id: userId,
          key,
          value,
        },
      });
      return;
    }),
  setUserCredits: adminProcedure
    .input(z.object({ userId: z.string(), credits: z.number() }))
    .mutation(async ({ input }) => {
      const { userId, credits } = input;
      if (credits < 0 || Number.isNaN(credits)) {
        throw new Error(`Invalid credits input: ${credits}`);
      }
      const user = await prisma.user.update({
        where: { id: userId },
        data: { credits },
      });
      return user;
    }),
});

export type AdminRouter = typeof adminRouter;
