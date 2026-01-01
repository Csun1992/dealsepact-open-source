import { z } from "zod";
import { prisma } from "~/server/db";
import AdminPageContent from "../../AdminPageContent";
import {
  UserSettingConfigs,
  type UserSettingKey,
} from "~/lib/types/user-setting/types";
import { getUserSetting } from "~/server/api/routers/user-setting/user-setting-router";
import UserSettingAdminEditor from "./setting-editor";
import UserCreditEditor from "./credit-editor";

const userIdSchema = z.object({
  userId: z.string(),
});

export default async function AdminUserPage(props: {
  params: Promise<unknown>;
}) {
  const { userId } = userIdSchema.parse(await props.params);
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

  const settings = await Promise.all(
    (Object.keys(UserSettingConfigs) as UserSettingKey[]).map(
      async (key: UserSettingKey) => {
        const { schema } = UserSettingConfigs[key];
        const setting = await getUserSetting(user, key);
        return { key, setting, schema };
      },
    ),
  );

  return (
    <AdminPageContent>
      <div className="flex flex-row items-center justify-between px-4 py-12">
        <div>
          <div>User ID: {userId}</div>
          <div>{user.email}</div>
        </div>
        <UserCreditEditor user={user} />
      </div>
      <div className="flex flex-col items-center">
        {settings.map((s) => (
          <div key={s.key} className="w-full max-w-4xl pb-2">
            <UserSettingAdminEditor
              userId={user.id}
              settingKey={s.key}
              setting={s.setting}
            />
          </div>
        ))}
      </div>
    </AdminPageContent>
  );
}
