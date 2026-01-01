import { Suspense } from "react";

import { serversideAuthRequired } from "~/server/auth/util";
import EditorClientsidePage from "./page-clientside";
import { prisma } from "~/server/db";
import UploadClientsidePage from "./upload-page-clientside";
import { api } from "~/trpc/server";
import ArrayUtil from "~/lib/utils/array-util";
import { MIME_TYPES } from "~/lib/utils/mime-types";
import { UserSettingProvider } from "../_clientside/providers/user-setting/provider";

const POWERPOINT_SUPPORTED_MIME_TYPES: string[] = [
  MIME_TYPES.IMAGE.PNG,
  MIME_TYPES.IMAGE.JPEG,
  MIME_TYPES.IMAGE.GIF,
  MIME_TYPES.IMAGE.BMP,
  MIME_TYPES.IMAGE.TIFF,
  MIME_TYPES.IMAGE.WMF,
];

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await serversideAuthRequired();
  const params = await searchParams;
  const projectIdString = params.projectId;
  if (typeof projectIdString !== "string") {
    throw new Error("Bad projectId");
  }
  const {
    file: files,
    genDocSections,
    ...project
  } = await prisma.project.findUniqueOrThrow({
    where: { id: Number.parseInt(projectIdString), user_id: session.user.id },
    include: { file: true, genDocSections: true },
  });
  if (project.state === "CREATED") {
    return (
      <Suspense>
        <UserSettingProvider>
          <UploadClientsidePage project={project} existingFiles={files} />
        </UserSettingProvider>
      </Suspense>
    );
  }
  const imagesAllMimes = await prisma.image.findMany({
    where: {
      file_id: { in: files.map((f) => f.id) },
      upload_source: "FILE_DUMP",
    },
    include: { file: true },
  });
  const images = imagesAllMimes.filter((image) =>
    POWERPOINT_SUPPORTED_MIME_TYPES.includes(image.file.mime_type),
  );
  const projectIdsStillProcessing = await api.file.getProjectsStillProcessing({
    projectIds: [project.id],
  });

  return (
    <Suspense>
      <EditorClientsidePage
        project={project}
        files={files}
        images={images}
        genDocSections={ArrayUtil.sortAscending(
          genDocSections,
          (s) => s.sort_order,
        )}
        projectIdsStillProcessing={projectIdsStillProcessing}
      />
    </Suspense>
  );
}
