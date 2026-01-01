import type { File } from "@prisma/client";
import arg from "arg";
import { MetadataKey } from "~/lib/types/project-metadata/types";
import { WEBSITE_MIME_TYPES } from "~/lib/utils/mime-types";
import { getProjectMetadata } from "~/server/api/routers/project-metadata/project-metadata-router";
import { prisma } from "~/server/db";
import PgBossJobConfig, { sendJob } from "~/server/pg-boss/job-config";

/**
 * Example run command:
 *
 * npm run script index-files -- --only-mime-types=application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
 */

async function deleteFileArtifacts(file: File) {
  await prisma.textChunk.deleteMany({
    where: { file_id: file.id },
  });
  await prisma.documentText.deleteMany({ where: { file_id: file.id } });
}

export async function reindexFile(file: File) {
  if (!WEBSITE_MIME_TYPES.includes(file.mime_type)) {
    await deleteFileArtifacts(file);
    await sendJob(
      PgBossJobConfig.UPLOAD_POST_PROCESSING,
      {
        fileId: file.id,
        projectId: file.project_id,
      },
      file.project_id,
    );
    return;
  }

  const crawlResult = await getProjectMetadata(
    file.project_id,
    MetadataKey.RAW_WEBSITE,
  );
  if (crawlResult == null) {
    return;
  }

  const thisPageCrawlResult = crawlResult.data.find(
    (page) => page.metadata.sourceURL === file.name,
  );

  if (thisPageCrawlResult == null) {
    return;
  }

  await deleteFileArtifacts(file);
  await sendJob(
    PgBossJobConfig.UPLOAD_POST_PROCESSING,
    {
      fileId: file.id,
      projectId: file.project_id,
      websiteMarkdown: thisPageCrawlResult.markdown,
    },
    file.project_id,
  );
}

export default async function main() {
  const args = arg({
    "--project-id": Number,
  });

  const projectId = args["--project-id"];
  if (projectId == null) {
    throw new Error(`Missing --project-id=ID argument. Correct syntax is:
npm run script reindex-project -- --project-id=<ID>`);
  }
  await prisma.project.findUniqueOrThrow({ where: { id: projectId } });

  const BATCH_SIZE = 50;
  const fetchPage = async (skip: number) => {
    return await prisma.file.findMany({
      where: {
        project_id: projectId,
      },
      skip: skip,
      take: BATCH_SIZE,
    });
  };

  let skip = 0;

  await prisma.project.update({
    where: { id: projectId },
    data: { state: "INDEXING" },
  });
  while (true) {
    const files = await fetchPage(skip);

    if (files.length === 0) {
      break;
    }

    for (const file of files) {
      try {
        await reindexFile(file);
      } catch (e) {
        console.error("Failed to process file", file.id, file.name, e);
      }
    }

    skip += BATCH_SIZE;
  }
}
