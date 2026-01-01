import React, { useEffect, useState } from "react";
import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";
import { type File } from "@prisma/client";
import CaretIcon from "~/app/_clientside/components/icons/caret-icon";
import { cn } from "~/app/_clientside/utils/style-util";

export type SourceSelection = {
  file: File;
  pageNum?: number;
};

type WebpageCarouselRotationAction = "next" | "previous";

export default function WebpageCarousel({
  rotateWebpageFile,
  webpageFiles,
  file,
}: {
  rotateWebpageFile: (data: SourceSelection) => void;
  webpageFiles: File[];
  file: File;
}) {
  const initialIndex = webpageFiles.findIndex(
    (webpage) => webpage.id === file.id,
  );
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  const handleRotation = (action: WebpageCarouselRotationAction) => {
    if (action === "next") {
      setCurrentIndex((pageIndex) =>
        pageIndex === webpageFiles.length - 1
          ? webpageFiles.length - 1
          : pageIndex + 1,
      );
    } else if (action === "previous") {
      setCurrentIndex((pageIndex) => (pageIndex === 0 ? 0 : pageIndex - 1));
    }
  };

  useEffect(() => {
    const newWebpageFile = webpageFiles[currentIndex];
    if (newWebpageFile == null) {
      throw new Error("page got out of index of file array");
    }
    rotateWebpageFile({ file: newWebpageFile });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") {
        handleRotation("previous");
      } else if (e.key === "ArrowRight") {
        handleRotation("next");
      }
    }
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex h-full w-full flex-row items-center justify-center space-x-16">
      {/* Left caret */}
      <div className="flex-shrink-0 items-center">
        <div
          onClick={() => handleRotation("previous")}
          className={cn(
            "rotate-90 transform cursor-pointer p-2",
            currentIndex === 0 && "pointer-events-none invisible",
          )}
        >
          <CaretIcon />
        </div>
      </div>

      {/* Iframe */}
      <div className="h-full flex-grow border">
        <iframe
          src={file?.name}
          className="h-full w-full border-none"
          sandbox="allow-scripts allow-same-origin"
        />
      </div>

      {/* Right caret */}
      <div className="flex-shrink-0 items-center">
        <div
          onClick={() => handleRotation("next")}
          className={cn(
            "-rotate-90 transform cursor-pointer p-2",
            currentIndex === webpageFiles.length - 1 &&
              "pointer-events-none invisible",
          )}
        >
          <CaretIcon />
        </div>
      </div>
    </div>
  );
}
