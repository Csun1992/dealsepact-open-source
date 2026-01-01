import arg from "arg";
import { reindexFile } from "~/server/api/routers/files";
import { prisma } from "~/server/db";

/**
 * Example run command:
 *
 * npm run script index-files -- --only-mime-types=application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
 */

export default async function main() {
  const args = arg({
    "--project-id": Number,
    "--file-id": Number,
    "--file-name": String,
    "--only-mime-types": String,
  });

  const mimeTypes = (args["--only-mime-types"] ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const projectId = args["--project-id"];
  const fileId = args["--file-id"];
  const fileName = args["--file-name"];
  if (projectId == null && fileId == null && fileName == null) {
    throw new Error(
      "Missing --project-id, --file-id and --file-name. Specify atleast one.",
    );
  }

  const BATCH_SIZE = 50;
  let fetchPage, project;
  if (projectId != null) {
    project = await prisma.project.findUniqueOrThrow({
      where: { id: projectId },
    });
    fetchPage = async (skip: number) => {
      return await prisma.file.findMany({
        where: {
          ...(mimeTypes.length === 0 ? {} : { mime_type: { in: mimeTypes } }),
          project_id: projectId,
        },
        skip: skip,
        take: BATCH_SIZE,
      });
    };
  } else if (fileId != null) {
    const file = await prisma.file.findUniqueOrThrow({ where: { id: fileId } });
    project = await prisma.project.findUniqueOrThrow({
      where: { id: file.project_id },
    });
    fetchPage = async (skip: number) => {
      return await prisma.file.findMany({
        where: {
          id: file.id,
          project_id: projectId,
        },
        skip: skip,
        take: BATCH_SIZE,
      });
    };
  } else if (fileName != null) {
    if (projectId == null) {
      throw new Error(
        "Passing --file-name requires specifying a project ID but --project-id was not set.",
      );
    }
    project = await prisma.project.findUniqueOrThrow({
      where: { id: projectId },
    });
    fetchPage = async (skip: number) => {
      return await prisma.file.findMany({
        where: {
          name: fileName,
          project_id: projectId,
        },
        skip: skip,
        take: BATCH_SIZE,
      });
    };
  } else {
    throw new Error(
      "Code should have errored before here. Script needs debugging.",
    );
  }
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: project.user_id },
  });

  let skip = 0;

  while (true) {
    const files = await fetchPage(skip);

    if (files.length === 0) {
      break;
    }

    for (const file of files) {
      console.log("Post processing file", file.id, file.name);
      try {
        await reindexFile(prisma, { project, user }, file);
        console.log("Finished processing file", file.id, file.name);
      } catch (e) {
        console.error("Failed to process file", file.id, file.name, e);
      }
    }

    skip += BATCH_SIZE;
  }
}
