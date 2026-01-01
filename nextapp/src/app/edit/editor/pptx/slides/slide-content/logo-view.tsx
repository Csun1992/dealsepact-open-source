import axios from "axios";
import React, { useRef, useState } from "react";
import { type z } from "zod";
import Button from "~/app/_clientside/components/design-system/button";
import Clickable from "~/app/_clientside/components/design-system/clickable";
import FileUploadZone from "~/app/_clientside/components/design-system/file-upload-zone";
import Modal from "~/app/_clientside/components/design-system/modal";
import Logger from "~/app/_clientside/utils/logger";
import { cn } from "~/app/_clientside/utils/style-util";
import { useSectionData } from "~/app/edit/providers/section-data-provider";
import {
  type ContextualUploadInputSchema,
  ContextualUploadResponseSchema,
} from "~/lib/types/api";
import { MIME_TYPES } from "~/lib/utils/mime-types";
import { trpcClient } from "~/trpc/react";
import { useExportRef } from "../../export-provider";
import { type SlideLayout } from "~/lib/types/synced/export.types";

async function uploadContextual(
  file: File,
  data: z.infer<typeof ContextualUploadInputSchema>,
): Promise<z.infer<typeof ContextualUploadResponseSchema>> {
  const formData = new FormData();

  formData.append("file", file);
  formData.append("jsonData", JSON.stringify(data));

  const response = await axios.post("/api/upload/contextual", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return ContextualUploadResponseSchema.parse(response.data);
}

async function getImageDimensions(
  file: File,
): Promise<{ width: number; height: number }> {
  return await new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      resolve({ width: img.width, height: img.height });
      URL.revokeObjectURL(img.src); // Clean up the object URL
    };

    img.onerror = () => {
      reject(new Error("Failed to load image"));
    };

    img.src = URL.createObjectURL(file);
  });
}

const ACCEPTED_MIME_TYPES = [MIME_TYPES.IMAGE.PNG, MIME_TYPES.IMAGE.JPEG];

export default function SellerLogoUpload({
  slideLayout,
  className,
}: {
  slideLayout: SlideLayout;
  className?: string;
}) {
  const { project, setProject } = useSectionData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const exportRef = useExportRef<HTMLImageElement>({
    slideLayout,
    content:
      project.seller_logo_id == null
        ? null
        : {
            imageId: project.seller_logo_id,
            backendConversionType: "convert-project-image",
            objectFit: "contain",
          },
  });

  const handleUpload = async (acceptedFile: File) => {
    setIsUploading(true);

    try {
      const { width, height } = await getImageDimensions(acceptedFile);

      const { project: updatedProject } = await uploadContextual(acceptedFile, {
        projectId: project.id,
        mimeType: acceptedFile.type,
        image: {
          width,
          height,
        },
        usage: "footer-logo",
      });
      setProject(updatedProject);
    } catch (error) {
      Logger.error("upload-footer-logo-failure", {
        error,
        logData: {},
      });
    }
    setIsUploading(false);
  };

  const [aspectRatio, setAspectRatio] = useState(1);

  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalHeight !== 0) {
      setAspectRatio(naturalWidth / naturalHeight);
    }
  };

  return (
    <>
      {project.seller_logo_id == null && (
        <Clickable
          className={cn(
            "text-md flex items-center border-2 border-dashed border-[#c0c0c0] px-2 text-[#808080]",
            className,
          )}
          onClick={() => setIsModalOpen(true)}
        >
          ADD LOGO
        </Clickable>
      )}
      {project.seller_logo_id != null && (
        <Clickable
          className={cn(className)}
          onClick={() => setIsModalOpen(true)}
          style={{ aspectRatio }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="h-full w-full object-contain"
            src={`/api/image?id=${project.seller_logo_id}`}
            alt="The seller's logo"
            ref={exportRef}
            onLoad={handleImageLoad}
          />
        </Clickable>
      )}
      {isModalOpen && (
        <Modal
          title="Set Footer Logo"
          size="xl"
          onClose={() => setIsModalOpen(false)}
        >
          <p className="pb-4 text-lg">
            Upload a logo to display on the footer of each slide.
          </p>
          {project.seller_logo_id == null && (
            <FileUploadZone
              supportedFilesCopy="JPG and PNG are supported"
              buttonCopy="Select Image"
              options={{
                accept: {
                  ...Object.fromEntries(
                    ACCEPTED_MIME_TYPES.map((mimeType) => [mimeType, []]),
                  ),
                },
                multiple: false,
                disabled: isUploading,
                onDrop: async (acceptedFiles) => {
                  const acceptedFile = acceptedFiles[0];
                  if (acceptedFile == null) {
                    return;
                  }
                  await handleUpload(acceptedFile);
                },
              }}
            />
          )}
          {project.seller_logo_id != null && (
            <div className="rounded-md border border-2 border-dashed p-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="h-full max-h-[20rem] w-full object-cover"
                src={`/api/image?id=${project.seller_logo_id}`}
                alt="The currently selected seller's logo"
              />
              <div className="flex w-full flex-row justify-between gap-4 pt-10">
                <div className="flex-1">
                  <Button
                    className="w-full"
                    variant={isRemoving || isUploading ? "disabled" : "default"}
                    loading={isUploading}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Change Logo
                  </Button>
                </div>
                <div className="flex-1">
                  <Button
                    className="w-full"
                    variant={isRemoving || isUploading ? "disabled" : "default"}
                    loading={isRemoving}
                    onClick={async () => {
                      setIsRemoving(true);
                      try {
                        const updatedProject =
                          await trpcClient.writer.removeFooterLogo.mutate({
                            projectId: project.id,
                          });
                        setProject(updatedProject);
                      } catch (error) {
                        Logger.error("remove-footer-logo-failure", {
                          error,
                          logData: {},
                        });
                      }
                      setIsRemoving(false);
                    }}
                  >
                    Remove Logo
                  </Button>
                </div>
              </div>
              <input
                type="file"
                accept={ACCEPTED_MIME_TYPES.join(", ")}
                ref={fileInputRef}
                className="hidden"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (file == null) {
                    return;
                  }

                  await handleUpload(file);
                }}
              />
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
