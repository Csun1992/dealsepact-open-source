"use client";

import React, { Suspense } from "react";
import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";
import { type File } from "@prisma/client";

const PdfFilePreview_DO_NOT_USE = React.lazy(() => import("./_pdf-preview"));

export default function PdfFilePreview({
  file,
  initialLoadPageNumber,
}: {
  file: File;
  initialLoadPageNumber?: number;
}) {
  return (
    <Suspense>
      <PdfFilePreview_DO_NOT_USE
        file={file}
        initialLoadPageNumber={initialLoadPageNumber}
      />
    </Suspense>
  );
}
