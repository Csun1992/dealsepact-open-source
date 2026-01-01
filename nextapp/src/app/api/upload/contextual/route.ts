import { NextResponse } from "next/server";
import { withPostHandler } from "../../route-base";
import {
  getOrCreateRootFolder,
  uploadFile,
  upsertDirectoriesToPath,
} from "~/server/api/routers/files";
import { prisma } from "~/server/db";
import {
  ContextualUploadInputSchema,
  type ContextualUploadResponseSchema,
} from "~/lib/types/api";
import { type z } from "zod";

export const POST = withPostHandler(
  ContextualUploadInputSchema,
  "form",
  async ({ session, file, data }) => {
    let project = await prisma.project.findUniqueOrThrow({
      where: { id: data.projectId, user_id: session.user.id },
    });

    const rootFolder = await getOrCreateRootFolder(prisma, project);
    const folder = await upsertDirectoriesToPath(prisma, project, rootFolder, [
      "images",
    ]);
    const binaryData = Buffer.from(await file.bytes());
    const dbFile = await uploadFile(
      prisma,
      project,
      {
        name: file.name,
        mimeType: data.mimeType,
        binaryData,
        sizeBytes: file.size,
        folder,
      },
      {
        duplicateFilenameStrategy: "append-count",
        triggerPostProcessing: false,
      },
    );

    const dbImage = await prisma.image.create({
      data: {
        file_id: dbFile.id,
        width: data.image.width,
        height: data.image.height,
        upload_source: "CONTEXTUAL_UPLOAD",
      },
    });

    if (data.usage === "footer-logo") {
      project = await prisma.project.update({
        where: { id: project.id },
        data: {
          seller_logo_id: dbImage.id,
        },
      });
    }
    const responseData: z.infer<typeof ContextualUploadResponseSchema> = {
      project,
      file: dbFile,
      image: dbImage,
    };
    return NextResponse.json(responseData);
  },
);
