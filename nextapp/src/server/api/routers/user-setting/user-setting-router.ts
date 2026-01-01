import { prisma } from "~/server/db";
import {
  createTRPCRouter,
  protectedProcedure,
  type trpcContextAuthenticatedType,
} from "../../trpc";
import {
  SetUserSettingInputSchema,
  UserSettingConfigs,
  type UserSettingKey,
  UserSettingKeySchema,
  type UserSettingResult,
} from "~/lib/types/user-setting/types";
import { type User } from "@prisma/client";

export async function getUserSetting<K extends UserSettingKey>(
  userIdOrUser: User | string,
  key: K,
): Promise<UserSettingResult<K> | null> {
  const userId =
    typeof userIdOrUser === "object" ? userIdOrUser.id : userIdOrUser;

  const userSetting = await prisma.userSetting.findUnique({
    where: { user_id_key: { user_id: userId, key } },
  });

  if (userSetting == null) {
    return null;
  }

  const config = UserSettingConfigs[key];
  return config.schema.parse(userSetting.value);
}

async function getUserSettingHandler<K extends UserSettingKey>({
  ctx,
  input: key,
}: {
  ctx: trpcContextAuthenticatedType;
  input: K;
}) {
  return await getUserSetting(ctx.session.user, key);
}

export const userSettingRouter = createTRPCRouter({
  get: protectedProcedure
    .input(UserSettingKeySchema)
    .query(getUserSettingHandler),
  set: protectedProcedure
    .input(SetUserSettingInputSchema)
    .mutation(async ({ ctx, input }) => {
      const { key, value } = input;
      const user_id = ctx.session.user.id;
      await prisma.userSetting.upsert({
        where: { user_id_key: { user_id, key } },
        update: {
          value,
        },
        create: {
          user_id,
          key,
          value,
        },
      });
      return;
    }),
});

export type UserSettingRouter = typeof userSettingRouter;
