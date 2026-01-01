"use client";

import { useState } from "react";
import Button from "~/app/_clientside/components/design-system/button";
import Clickable from "~/app/_clientside/components/design-system/clickable";
import Textarea from "~/app/_clientside/components/design-system/text-area";
import {
  type UserSettingResult,
  type UserSettingKey,
} from "~/lib/types/user-setting/types";
import { trpcClient } from "~/trpc/react";

export default function UserSettingAdminEditor<K extends UserSettingKey>({
  settingKey,
  setting,
  userId,
}: {
  settingKey: K;
  setting: UserSettingResult<K> | null;
  userId: string;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const initialSettingJson = JSON.stringify(setting);
  const [modifiedValueJsonString, setModifiedValueJsonString] =
    useState(initialSettingJson);
  return (
    <div className="rounded-md border-2">
      <Clickable className="w-full" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="flex flex-row justify-between p-6">
          <div>{settingKey}</div>
          <div>{setting == null ? "NOT SET" : "SET"}</div>
        </div>
      </Clickable>
      {isExpanded && (
        <div className="flex w-full flex-col items-center justify-center gap-2 pb-2">
          <Textarea
            className="w-full max-w-3xl"
            placeholder={`Enter a value for user setting ${settingKey}`}
            value={modifiedValueJsonString}
            onChange={(event) =>
              setModifiedValueJsonString(event.currentTarget.value)
            }
          ></Textarea>
          <div className="flex flex-row gap-4">
            <Button
              size="lg"
              variant={
                initialSettingJson === modifiedValueJsonString
                  ? "disabled"
                  : "default"
              }
              onClick={() => setModifiedValueJsonString(initialSettingJson)}
            >
              Discard
            </Button>
            <Button
              size="lg"
              variant={
                initialSettingJson === modifiedValueJsonString
                  ? "disabled"
                  : "default"
              }
              managedLoading
              onClick={async () => {
                await trpcClient.admin.setUserSetting.mutate({
                  userId,
                  payload: {
                    key: settingKey,
                    value: JSON.parse(modifiedValueJsonString),
                  },
                });
                window.location.reload();
              }}
            >
              Save
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
