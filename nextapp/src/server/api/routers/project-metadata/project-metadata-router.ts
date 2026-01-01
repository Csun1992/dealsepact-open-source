import { z } from "zod";
import {
  createTRPCRouter,
  protectedProcedure,
  type trpcContextAuthenticatedType,
} from "../../trpc";
import { type User, type MetaData, type Project } from "@prisma/client";
import { prisma } from "~/server/db";
import {
  MetadataConfigs,
  type MetadataKey,
  MetadataKeySchema,
  type MetadataResult,
} from "~/lib/types/project-metadata/types";
import { type AICallAttribution } from "../../ai-calls/ai-call-utils";
import lazyLoadMetadata from "./lazy-loaders/lazy-load";
import { getUserSetting } from "../user-setting/user-setting-router";
import { UserSettingKey } from "~/lib/types/user-setting/types";

export async function getProjectMetadata<K extends MetadataKey>(
  projectIdOrProject: Project | number,
  key: K,
  lazyLoadData?: { user: User; project: Project },
): Promise<MetadataResult<K> | null> {
  const projectId =
    typeof projectIdOrProject === "object"
      ? projectIdOrProject.id
      : projectIdOrProject;

  let metadata = await prisma.metaData.findUnique({
    where: { project_id_key: { project_id: projectId, key } },
  });

  if (metadata == null) {
    if (lazyLoadData == null) {
      return null;
    }
    const redaction =
      (await getUserSetting(lazyLoadData.user, UserSettingKey.REDACTION)) ??
      false;
    const lazyLoadResult = await lazyLoadMetadata({
      key,
      redaction,
      ...lazyLoadData,
    });
    if (lazyLoadResult.status === "failure") {
      return null;
    }

    metadata = await setProjectMetadata(
      lazyLoadResult.attribution,
      key,
      lazyLoadResult.result,
    );
  }

  const config = MetadataConfigs[key];
  return config.schema.parse(metadata.value);
}

export async function setProjectMetadata<K extends MetadataKey>(
  attribution: AICallAttribution,
  key: K,
  value: MetadataResult<K>,
): Promise<MetaData> {
  return await prisma.metaData.upsert({
    where: { project_id_key: { project_id: attribution.project.id, key } },
    create: {
      project_id: attribution.project.id,
      key,
      value,
      chain_of_thought_uuid: attribution.chainOfThoughtUUID,
    },
    update: {
      value,
      chain_of_thought_uuid: attribution.chainOfThoughtUUID,
    },
  });
}

async function getProjectMetadataHandler<K extends MetadataKey>({
  ctx,
  input,
}: {
  ctx: trpcContextAuthenticatedType;
  input: { key: K; projectId: number };
}) {
  const { key, projectId } = input;
  const project = await prisma.project.findUniqueOrThrow({
    where: { id: projectId, user_id: ctx.session.user.id },
  });

  return await getProjectMetadata(project, key, {
    user: ctx.session.user,
    project,
  });
}

export const projectMetadataRouter = createTRPCRouter({
  get: protectedProcedure
    .input(z.object({ key: MetadataKeySchema, projectId: z.number() }))
    .query(getProjectMetadataHandler),
});

export type ProjectMetadataRouter = typeof projectMetadataRouter;
