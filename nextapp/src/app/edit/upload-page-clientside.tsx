"use client";

import { type Project, type File as DbFile } from "@prisma/client";
import Button from "../_clientside/components/design-system/button";
import { useCallback, useEffect, useRef, useState } from "react";
import { type uploadFileQuerySchema } from "../api/upload/types";
import { type z } from "zod";
import axios from "axios";
import { cn } from "../_clientside/utils/style-util";
import { BLock } from "~/lib/utils/utils";
import { APP_HEADER_HEIGHT } from "../_clientside/components/app-header";
import Logger from "../_clientside/utils/logger";
import FileUploadZone from "../_clientside/components/design-system/file-upload-zone";
import { UserSettingKey } from "~/lib/types/user-setting/types";
import { trpcClient } from "~/trpc/react";
import { useRouter } from "next/navigation";

const BOTTOM_BAR_HEIGHT = 94;

function shouldExcludeFile(file: File) {
  return file.name === ".DS_Store";
}

async function uploadFile(
  file: File,
  project: Project,
  onUploadProgress: (progressFraction: number) => void,
) {
  const pathString =
    "relativePath" in file
      ? (file.relativePath as string)
      : file.webkitRelativePath.length > 0
        ? file.webkitRelativePath
        : "/";
  const queryParams: z.infer<typeof uploadFileQuerySchema> = {
    folderPath: pathString.split("/").slice(0, -1).join("/"),
    fileName: file.name,
    projectIdString: project.id.toString(),
    mimeType: file.type,
    sizeBytes: `${file.size}`,
  };
  const queryString = new URLSearchParams(queryParams).toString();
  try {
    await axios.post(`/api/upload?${queryString}`, file, {
      headers: {
        "Content-Type": "application/octet-stream",
      },
      onUploadProgress: (progressEvent) => {
        const progressFraction =
          progressEvent.loaded / (progressEvent.total ?? file.size);
        onUploadProgress(progressFraction);
      },
    });
    Logger.event("file-upload-success", {
      logData: {
        fileName: file.name,
        wasFolderUpload: file.webkitRelativePath.length > 0,
      },
    });
  } catch (error) {
    Logger.error("file-upload-failure", {
      error,
      logData: {
        fileName: file.name,
        wasFolderUpload: file.webkitRelativePath.length > 0,
      },
    });
  }
}

type FileUploadQueueItem = {
  file: File | { name: string; existingFile: true };
  fileIdx: number;
  progress: number;
  isComplete: boolean;
};

const uploadLock = BLock();
let fileIdx = 0;
export default function UploadClientsidePage({
  project,
  existingFiles,
}: {
  project: Project;
  existingFiles: DbFile[];
}) {
  const router = useRouter();
  const [numDrops, setNumDrops] = useState(0);
  const fileUploadQueueRef = useRef<FileUploadQueueItem[]>([]);
  const [uploadingFiles, _setUploadingFiles_DO_NOT_CALL_DIRECTLY] = useState<
    FileUploadQueueItem[]
  >(
    existingFiles.map((f) => ({
      file: { name: f.name, existingFile: true },
      fileIdx: fileIdx++,
      progress: 1,
      isComplete: true,
    })),
  );
  const setUploadingFiles = (
    getNewState: (
      oldUploadingFiles: FileUploadQueueItem[],
    ) => FileUploadQueueItem[],
  ) => {
    const newState = getNewState(fileUploadQueueRef.current);
    fileUploadQueueRef.current = newState;
    _setUploadingFiles_DO_NOT_CALL_DIRECTLY(newState);
  };
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      Logger.event("on-file-drop", {
        logData: {
          numAcceptedFiles: acceptedFiles.length,
          wasFolderUpload:
            (acceptedFiles[0]?.webkitRelativePath ?? "").length > 0,
        },
      });
      setNumDrops(numDrops + 1);
      setUploadingFiles((currentFiles) => [
        ...currentFiles,
        ...acceptedFiles
          .filter((file) => !shouldExcludeFile(file))
          .map((file) => ({
            file,
            fileIdx: fileIdx++,
            progress: 0,
            isComplete: false,
          })),
      ]);
    },
    [numDrops],
  );

  useEffect(() => {
    void uploadLock.withLock(async () => {
      const needsUpload = fileUploadQueueRef.current.filter(
        ({ isComplete }) => !isComplete,
      );
      for (const fs of needsUpload) {
        const { file, fileIdx } = fs;
        if ("existingFile" in file) {
          continue;
        }
        await uploadFile(file, project, (progressFraction) => {
          setUploadingFiles((fs) =>
            fs.map((f) =>
              f.fileIdx !== fileIdx ? f : { ...f, progress: progressFraction },
            ),
          );
        });
        setUploadingFiles((fs) =>
          fs.map((f) =>
            f.fileIdx !== fileIdx ? f : { ...f, isComplete: true },
          ),
        );
      }
    });
  }, [numDrops, fileUploadQueueRef, project]);

  const isUploadInProgress =
    uploadingFiles.length > 0 &&
    uploadingFiles.some(({ isComplete }) => !isComplete);
  const isUploadComplete = uploadingFiles.length > 0 && !isUploadInProgress;

  const uploadInProgressFiles = uploadingFiles.filter(
    ({ isComplete }) => !isComplete,
  );
  const uploadCompletedFiles = uploadingFiles.filter(
    ({ isComplete }) => isComplete,
  );
  return (
    <div className="flex h-full w-full flex-col items-center">
      <div
        className="w-[1200px] max-w-full px-12 py-6"
        style={{
          height: `calc(100vh - ${APP_HEADER_HEIGHT}px)`,
        }}
      >
        <div className="relative h-full w-full">
          <div className="h-full w-full overflow-y-auto rounded-md border bg-white shadow-md">
            <div className="flex min-h-full min-w-full flex-col items-center p-6">
              <h1 className="pb-4 pt-4 text-5xl font-medium">{project.name}</h1>
              <p className="pb-6 text-lg font-medium">
                Upload your files to get started
              </p>
              <div>
                <FileUploadZone
                  options={{ onDrop }}
                  className={{
                    "w-[620px] py-12": uploadingFiles.length > 0,
                    "w-[820px] py-24": uploadingFiles.length === 0,
                  }}
                  supportedFilesCopy="DOC, Excel or PDF types are supported"
                  buttonCopy="Select Files"
                />
                {uploadInProgressFiles.length > 0 && (
                  <div>
                    <p className="pb-4 pt-12 text-lg font-medium">
                      Files uploading
                    </p>
                    {uploadInProgressFiles.map(
                      ({ file, fileIdx, progress, isComplete }) => (
                        <div
                          key={fileIdx}
                          className="mb-4 overflow-hidden rounded-md border-2"
                        >
                          <div className="h-1" />
                          <div className="p-3">{file.name}</div>
                          <div
                            className={cn(
                              "h-1 transition-all duration-500 ease-in-out",
                              isComplete ? "bg-[#11AF22]" : "bg-black",
                            )}
                            style={{ width: `${(progress * 100).toFixed(1)}%` }}
                          />
                        </div>
                      ),
                    )}
                  </div>
                )}
                {uploadCompletedFiles.length > 0 && (
                  <div>
                    <p className="pb-4 pt-12 text-lg font-medium">
                      Files uploaded
                    </p>
                    {[...uploadCompletedFiles]
                      .reverse()
                      .map(({ file, fileIdx, progress, isComplete }) => (
                        <div
                          key={fileIdx}
                          className="mb-4 overflow-hidden rounded-md border-2"
                        >
                          <div className="h-1" />
                          <div className="p-3">{file.name}</div>
                          <div
                            className={cn(
                              "h-1 transition-all duration-500 ease-in-out",
                              isComplete ? "bg-[#11AF22]" : "bg-black",
                            )}
                            style={{ width: `${(progress * 100).toFixed(1)}%` }}
                          />
                        </div>
                      ))}
                  </div>
                )}
              </div>
              <div className="w-full" style={{ height: BOTTOM_BAR_HEIGHT }} />
            </div>
            {isUploadComplete && (
              <div
                className="absolute bottom-0 left-0 right-0 flex items-center justify-center rounded-b-md border-t bg-white"
                style={{ height: BOTTOM_BAR_HEIGHT }}
              >
                <div className="flex flex-col items-center">
                  <Button
                    size="lg"
                    variant="default"
                    managedLoading
                    onClick={async () => {
                      Logger.event("upload-page-continue-clicked", {
                        projectId: project.id,
                      });
                      await trpcClient.project.finishUploadingFiles.mutate({
                        projectId: project.id,
                      });
                      const disclaimerTemplate =
                        await trpcClient.userSetting.get.query(
                          UserSettingKey.DISCLAIMER_TEMPLATE,
                        );
                      if (disclaimerTemplate == null) {
                        return router.push(
                          `/set-disclaimer?projectId=${project.id}`,
                        );
                      } else {
                        window.location.reload();
                      }
                    }}
                  >
                    Continue
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
