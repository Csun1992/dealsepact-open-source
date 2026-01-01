import { type Project } from "@prisma/client";
import {
  type MetadataKey,
  type MetadataResult,
} from "~/lib/types/project-metadata/types";
import { trpcClient } from "~/trpc/react";

export async function fetchProjectMetadata<K extends MetadataKey>(
  projectIdOrProject: number | Project,
  key: K,
): Promise<MetadataResult<K> | null> {
  const projectId =
    typeof projectIdOrProject === "object"
      ? projectIdOrProject.id
      : projectIdOrProject;
  const res = await trpcClient.projectMetadata.get.query({
    projectId,
    key,
  });

  return res;
}
