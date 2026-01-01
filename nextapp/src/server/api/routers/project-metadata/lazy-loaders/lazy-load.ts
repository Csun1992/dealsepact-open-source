import { type User, type Project } from "@prisma/client";
import {
  MetadataKey,
  type MetadataResult,
} from "~/lib/types/project-metadata/types";
import getBusinessName from "./business-name";
import { type AICallAttribution } from "~/server/api/ai-calls/ai-call-utils";
import { getUserSetting } from "../../user-setting/user-setting-router";
import { UserSettingKey } from "~/lib/types/user-setting/types";

export type LazyLoadMetadataResult<K extends MetadataKey> =
  | {
      status: "failure";
    }
  | {
      status: "success";
      result: MetadataResult<K>;
      attribution: AICallAttribution;
    };

export type LazyLoadMetadataInput<K extends MetadataKey> = {
  user: User;
  project: Project;
  key: K;
  redaction: boolean;
};

export default async function lazyLoadMetadata<K extends MetadataKey>({
  key,
  ...otherInputArguments
}: LazyLoadMetadataInput<K>): Promise<LazyLoadMetadataResult<K>> {
  if (key === MetadataKey.BUSINESS_NAME) {
    const user = otherInputArguments.user;
    const redaction =
      (await getUserSetting(user, UserSettingKey.REDACTION)) ?? false;
    return await getBusinessName({ key, ...otherInputArguments, redaction });
  }
  return { status: "failure" };
}
