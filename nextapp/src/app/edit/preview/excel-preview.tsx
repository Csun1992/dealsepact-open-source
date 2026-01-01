"use client";

import { type File } from "@prisma/client";
import { Workbook } from "exceljs";
import Script from "next/script";
import { useEffect, useState } from "react";
import Spinner from "~/app/_clientside/components/design-system/spinner";
import Logger from "~/app/_clientside/utils/logger";
import { trpcClient } from "~/trpc/react";
import LuckysheetReact from "../luckysheet-react";
import { MAX_PREVIEW_FILE_SIZE_MB } from "~/server/api/routers/consts";

export default function ExcelFilePreview({
  file,
  initialLoadSheetIdx,
}: {
  file: File;
  initialLoadSheetIdx: number;
}) {
  const [workbook, setWorkbook] = useState<Workbook>();
  const [workbookLoadError, setWorkbookLoadError] = useState<
    "file-too-big" | "unexpected"
  >();

  useEffect(() => {
    setWorkbook(undefined);
    setWorkbookLoadError(undefined);
    void (async () => {
      try {
        const loadResult = await trpcClient.file.getFilePreviewData.query({
          fileId: file.id,
          projectId: file.project_id,
        });
        if (!loadResult.success) {
          setWorkbookLoadError(loadResult.error);
          return;
        }
        const binaryData = Buffer.from(loadResult.base64Binary, "base64");
        const workbook = new Workbook();
        await workbook.xlsx.load(binaryData);
        setWorkbook(workbook);
      } catch (error) {
        Logger.error("excel-file-preview-load-failure", {
          error,
          logData: { fileId: file.id },
        });
        setWorkbookLoadError("unexpected");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file.id, file.project_id]);

  const scripts = (
    <>
      <Script
        src="/luckysheet/plugins/js/plugin.js"
        strategy="afterInteractive"
      />
      <Script src="/luckysheet/luckysheet.umd.js" strategy="afterInteractive" />
    </>
  );

  if (workbookLoadError != null) {
    return (
      <div className="flex h-full items-center justify-center">
        {scripts}
        <p>
          {(() => {
            switch (workbookLoadError) {
              case "file-too-big":
                return `Unable to load this Excel file because it is too big. The max size is ${MAX_PREVIEW_FILE_SIZE_MB} MB.`;
              case "unexpected":
                return "Failed to load this Excel file preview.";
            }
          })()}
        </p>
      </div>
    );
  }

  if (workbook == null) {
    return (
      <div className="flex h-full items-center justify-center">
        {scripts}
        <Spinner />
      </div>
    );
  }

  return (
    <div className="h-full">
      {scripts}
      <LuckysheetReact
        workbook={workbook}
        selectedSheetIdxOnLoad={initialLoadSheetIdx}
        file={file}
      />
    </div>
  );
}
