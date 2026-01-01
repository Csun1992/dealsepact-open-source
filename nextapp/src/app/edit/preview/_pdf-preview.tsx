"use client";

import React, { useCallback, useEffect, useState } from "react";
import Spinner from "~/app/_clientside/components/design-system/spinner";
import { trpcClient } from "~/trpc/react";
import { MAX_PREVIEW_FILE_SIZE_MB } from "~/server/api/routers/consts";
import { pdfjs, Document, Page } from "react-pdf";
import { useResizeObserver } from "@wojtekmaj/react-hooks";
import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";
import { type File } from "@prisma/client";
import Logger from "~/app/_clientside/utils/logger";
import GreyBoxPreviewWrapper from "./grey-box-preview-wrapper";
import { cn } from "~/app/_clientside/utils/style-util";
import { sleep } from "@trpc/server/unstable-core-do-not-import";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

const pdfOptions = {
  cMapUrl: "/cmaps/",
  standardFontDataUrl: "/standard_fonts/",
};

export default function PdfFilePreview_DO_NOT_USE({
  file,
  initialLoadPageNumber,
}: {
  file: File;
  initialLoadPageNumber?: number;
}) {
  const [pdfBlob, setPdfBlob] = useState<Blob>();
  const [numPages, setNumPages] = useState<number>();
  const [pdfLoadError, setPdfLoadError] = useState<
    "file-too-big" | "unexpected"
  >();
  const [containerRef, setContainerRef] = useState<HTMLElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>();

  const onResize = useCallback<ResizeObserverCallback>((entries) => {
    const [entry] = entries;

    if (entry) {
      setContainerWidth(entry.contentRect.width);
    }
  }, []);

  useResizeObserver(containerRef, {}, onResize);

  useEffect(() => {
    setPdfBlob(undefined);
    setPdfLoadError(undefined);
    void (async () => {
      try {
        const loadResult = await trpcClient.file.getFilePreviewData.query({
          fileId: file.id,
          projectId: file.project_id,
        });
        if (!loadResult.success) {
          setPdfLoadError(loadResult.error);
          return;
        }
        const binaryData = Buffer.from(loadResult.base64Binary, "base64");
        setPdfBlob(new Blob([binaryData]));
      } catch (error) {
        Logger.error("excel-file-preview-load-failure", {
          error,
          logData: { fileId: file.id },
        });
        setPdfLoadError("unexpected");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file.id, file.project_id]);

  useEffect(() => {
    if (
      containerRef == null ||
      initialLoadPageNumber == null ||
      initialLoadPageNumber <= 1
    ) {
      return;
    }
    void (async () => {
      let pageElement = containerRef.querySelector(
        `#pdf-page-wrapper-${initialLoadPageNumber}`,
      );
      while (pageElement == null) {
        await sleep(50);
        pageElement = containerRef.querySelector(
          `#pdf-page-wrapper-${initialLoadPageNumber}`,
        );
      }
      pageElement.scrollIntoView({ block: "start", behavior: "instant" });
    })();
  }, [containerRef, initialLoadPageNumber]);

  if (pdfLoadError != null) {
    return (
      <GreyBoxPreviewWrapper>
        <p>
          {(() => {
            switch (pdfLoadError) {
              case "file-too-big":
                return `Unable to load this PDF file because it is too big. The max size is ${MAX_PREVIEW_FILE_SIZE_MB} MB.`;
              case "unexpected":
                return "Failed to load this PDF file preview.";
            }
          })()}
        </p>
      </GreyBoxPreviewWrapper>
    );
  }

  if (pdfBlob == null) {
    return (
      <GreyBoxPreviewWrapper>
        <div className="flex h-[600px] w-full items-center justify-center">
          <Spinner />
        </div>
      </GreyBoxPreviewWrapper>
    );
  }

  return (
    <GreyBoxPreviewWrapper>
      <div ref={setContainerRef}>
        <Document
          file={pdfBlob}
          options={pdfOptions}
          onLoadError={() => {
            setPdfLoadError("unexpected");
          }}
          onLoadSuccess={({ numPages: nextNumPages }) => {
            console.log("onLoadSuccess!", nextNumPages);
            setNumPages(nextNumPages);
          }}
          onLoadStart={() => setNumPages(undefined)}
        >
          {numPages &&
            Array.from(new Array(numPages)).map((_, index) => (
              <div
                key={index}
                id={`pdf-page-wrapper-${index + 1}`}
                className={cn(
                  index !== numPages - 1 && "pb-6",
                  index !== 0 && "pt-6",
                )}
              >
                <div className="shadow-md">
                  <Page pageNumber={index + 1} width={containerWidth} />
                </div>
              </div>
            ))}
        </Document>
      </div>
    </GreyBoxPreviewWrapper>
  );
}
