import { prisma } from "~/server/db";
import Flask from "../flask";
import { type FileUploadPostProcessingParams } from "../routers/files";
import Logger from "~/server/utils/logger";
import { getDefaultOutline, OUTLINE_KEY } from "~/lib/types/default-outline";
import { isImage } from "~/lib/utils/mime-types";
import { MetadataKey } from "~/lib/types/project-metadata/types";
import { IMAGE_FOLDER_NAME_IN_SHAREPOINT } from "../scraper/webScrape";
import { getProjectMetadata } from "../routers/project-metadata/project-metadata-router";
import { getUserSetting } from "../routers/user-setting/user-setting-router";
import { UserSettingKey } from "~/lib/types/user-setting/types";

export enum ImageSources {
  WEBSITE = "WEBSITE",
  FILES_UPLOAD = "FILES",
  USER_UPLOAD = "USER",
  STOCK_PHOTO = "STOCK_PHTOTO",
}

export async function imageFileUploadPostProcessing({
  attribution,
  file,
  binaryData,
}: FileUploadPostProcessingParams) {
  if (!isImage(file.mime_type)) {
    Logger.error("image-classificaiton-mime-type-mismatching-error", {
      data: { mime_type: file.mime_type },
    });
    return;
  }
  const redaction = await getUserSetting(
    attribution.user,
    UserSettingKey.REDACTION,
  );
  const outlineKey = await getUserSetting(
    attribution.user,
    UserSettingKey.OUTLINE_NAME,
  );
  const DEFAULT_OUTLINE = getDefaultOutline(
    redaction ?? false,
    outlineKey ?? OUTLINE_KEY.DEFAULT,
  );
  let outlinePrompt = "";
  Object.entries(DEFAULT_OUTLINE).map(([section, outline]) => {
    outlinePrompt += `# Section: ${section}\n`;
    outline.map((subsection, index) => {
      outlinePrompt =
        outlinePrompt +
        `## Subsection ${index + 1}: ${subsection.title}\n` +
        `#### Description: ${subsection.content.map((c) => c.description).join(";")}\n`;
    });
    outlinePrompt = outlinePrompt + "\n\n";
  });
  outlinePrompt += `# Section: Photo Gallery\n## Subsection 1: Photos related to the business\n#### Description: All the high quality photos that shows different aspect of the business\n`;

  const companyDescription =
    (await getProjectMetadata(attribution.project, MetadataKey.SUMMARY)) ?? "";
  const folder = await prisma.folder.findUniqueOrThrow({
    where: {
      id: file.folder_id,
    },
  });
  const imageSource =
    folder.name === IMAGE_FOLDER_NAME_IN_SHAREPOINT
      ? ImageSources.WEBSITE
      : ImageSources.FILES_UPLOAD;
  const sections = Object.keys(DEFAULT_OUTLINE);
  const classificationResult = await Flask.classifyImages(
    binaryData,
    file.name,
    companyDescription,
    outlinePrompt,
    sections,
    file.mime_type,
    imageSource,
  );
  if (classificationResult == null) {
    return;
  }
  const { width, height, imageSection, isPhoto } = classificationResult;
  await prisma.image.create({
    data: {
      file_id: file.id,
      width: width,
      height: height,
      is_photo: isPhoto,
      image_category: imageSection,
      upload_source: "FILE_DUMP",
    },
  });
}
