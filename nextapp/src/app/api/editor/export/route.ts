import { NextResponse } from "next/server";
import { withPostHandler } from "../../route-base";
import Flask from "~/server/api/flask";
import {
  type ExportableContent,
  ExportPptxFrontendSchema,
  type ExportPptxSchema,
  type FrontendExportableContent,
  type BackendConvertableProjectImage,
  type ExportableImageSchema,
  type BackendConvertableAppImage,
} from "~/lib/types/synced/export.types";
import { prisma } from "~/server/db";
import { type z } from "zod";
import { downloadFileFromSharePoint } from "~/server/3p/microsoft";
import * as fs from "fs/promises";
import path from "path";
import { assertUnreachable } from "~/lib/utils/utils";

async function convertAppImage(
  content: z.infer<typeof BackendConvertableAppImage>,
): Promise<z.infer<typeof ExportableImageSchema>> {
  const filePath = path.join(
    process.cwd(),
    "public",
    "static",
    "image",
    content.imagePath,
  );

  const imageBuffer = await fs.readFile(filePath);
  return {
    image_b64: imageBuffer.toString("base64"),
    mime_type: content.mimeType,
    width_px: content.width,
    height_px: content.height,
    objectFit: content.objectFit,
  };
}

async function convertProjectImage(
  content: z.infer<typeof BackendConvertableProjectImage>,
): Promise<z.infer<typeof ExportableImageSchema>> {
  const { file, ...image } = await prisma.image.findUniqueOrThrow({
    where: { id: content.imageId },
    include: { file: true },
  });
  const binaryData = await downloadFileFromSharePoint(file.sharepoint_id);
  return {
    image_b64: binaryData.toString("base64"),
    mime_type: file.mime_type,
    width_px: image.width,
    height_px: image.height,
    objectFit: content.objectFit,
  };
}

async function convertFrontendExportableContentToPython(
  content: z.infer<typeof FrontendExportableContent>,
): Promise<z.infer<typeof ExportableContent>> {
  if (!("backendConversionType" in content)) {
    return content;
  }
  if (content.backendConversionType === "convert-project-image") {
    return await convertProjectImage(content);
  }
  if (content.backendConversionType === "convert-app-image") {
    return await convertAppImage(content);
  }
  assertUnreachable(content);
}

async function convertFrontendDataToPythonData(
  data: z.infer<typeof ExportPptxFrontendSchema>,
): Promise<z.infer<typeof ExportPptxSchema>> {
  return {
    ...data,
    exportSlides: await Promise.all(
      data.exportSlides.map(async (slide) => ({
        ...slide,
        exportNodes: await Promise.all(
          slide.exportNodes.map(async (node) => {
            const convertedContent =
              await convertFrontendExportableContentToPython(node.content);
            return {
              ...node,
              content: convertedContent,
            };
          }),
        ),
      })),
    ),
  };
}

export const POST = withPostHandler(
  ExportPptxFrontendSchema,
  "json",
  async ({ data }) => {
    const convertedData = await convertFrontendDataToPythonData(data);
    const pptxBuffer = await Flask.exportToPptx(convertedData);

    return new NextResponse(pptxBuffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "Content-Disposition": `attachment; filename="converted.pptx"`,
      },
    });
  },
);
