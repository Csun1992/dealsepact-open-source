"use client";

import React, {
  createContext,
  type ReactNode,
  useContext,
  useState,
  useEffect,
} from "react";
import {
  type SetUserSettingInputSchema,
  type UserSettingConfigs,
  type UserSettingKey,
  type UserSettingResult,
} from "~/lib/types/user-setting/types";
import { type z } from "zod";
import { trpcClient } from "~/trpc/react";

type UserSettingMap = {
  [K in UserSettingKey]?: z.infer<
    (typeof UserSettingConfigs)[K]["schema"]
  > | null;
};

type UserSettingContextType = {
  userSettingMap: UserSettingMap;
  getAndCacheUserSetting: <K extends UserSettingKey>(
    key: K,
  ) => Promise<UserSettingResult<K> | null>;
  setAndUpdateUserSetting: (
    input: z.infer<typeof SetUserSettingInputSchema>,
  ) => Promise<void>;
};

const UserSettingContext = createContext<UserSettingContextType | undefined>(
  undefined,
);

export const UserSettingProvider = ({ children }: { children: ReactNode }) => {
  const [userSettingMap, setUserSettingMap] = useState<UserSettingMap>({});

  const getAndCacheUserSetting = async <K extends UserSettingKey>(
    key: K,
  ): Promise<UserSettingResult<K> | null> => {
    if (userSettingMap[key] !== undefined) {
      return userSettingMap[key];
    }
    const value = await trpcClient.userSetting.get.query(key);
    setUserSettingMap((prev) => ({ ...prev, [key]: value }));
    return value;
  };

  const setAndUpdateUserSetting = async (
    setting: z.infer<typeof SetUserSettingInputSchema>,
  ): Promise<void> => {
    await trpcClient.userSetting.set.mutate(setting);
    setUserSettingMap((prev) => ({ ...prev, [setting.key]: setting.value }));
  };

  return (
    <UserSettingContext.Provider
      value={{
        userSettingMap,
        setAndUpdateUserSetting,
        getAndCacheUserSetting,
      }}
    >
      {children}
    </UserSettingContext.Provider>
  );
};

export const useUserSetting = <K extends UserSettingKey>(
  key: K,
): { isLoading: boolean; value: UserSettingResult<K> | null } => {
  const context = useContext(UserSettingContext);
  if (!context) {
    throw new Error("useUserSetting must be used within a UserSettingProvider");
  }
  const { userSettingMap, getAndCacheUserSetting } = context;
  const value = userSettingMap[key];

  useEffect(() => {
    if (value === undefined) {
      void getAndCacheUserSetting(key);
    }
  }, [key, value, getAndCacheUserSetting]);

  const isLoading = value === undefined;
  return { isLoading, value: value ?? null };
};

export function useUpdateUserSetting() {
  const context = useContext(UserSettingContext);
  if (!context) {
    throw new Error(
      "useUpdateUserSetting must be used within a UserSettingProvider",
    );
  }
  const { setAndUpdateUserSetting } = context;
  return async function updateUserSetting(
    setting: z.infer<typeof SetUserSettingInputSchema>,
  ): Promise<void> {
    await setAndUpdateUserSetting(setting);
  };
}
