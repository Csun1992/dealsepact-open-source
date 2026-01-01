import { z } from "zod";
import { withGetHandler } from "../route-base";
import { NextResponse } from "next/server";
import { downloadFileFromSharePoint } from "~/server/3p/microsoft";
import { prisma } from "~/server/db";

export const GET = withGetHandler(
  z.object({ id: z.string() }),
  async ({ session, data }) => {
    const { file } = await prisma.image.findUniqueOrThrow({
      where: { id: data.id },
      include: { file: true },
    });
    await prisma.project.findUniqueOrThrow({
      where: { id: file.project_id, user_id: session.user.id },
    });
    const binaryData = await downloadFileFromSharePoint(file.sharepoint_id);

    return new NextResponse(binaryData, {
      headers: {
        "Content-Type": file.mime_type,
        "Cache-Control": "public, max-age=86400", // Cache for 1 day
      },
    });
  },
);
