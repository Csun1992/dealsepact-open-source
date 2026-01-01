import {
  type ExportThemeLayoutSchema,
  themeFontToCss,
} from "~/lib/types/synced/export.types";
import { useSlideTheme } from "../pptx-editor-utils";
import React from "react";
import { type z } from "zod";
import { assertUnreachable } from "~/lib/utils/utils";

const SLIDE_WIDTH_PX = 960;
const SLIDE_HEIGHT_PX = 720;
// TODO measure instead of hardcode
const SLIDE_CONTENT_HEIGHT_PX = 632.02;
const SLIDE_CONTENT_WIDTH_PX = 896.01;

const A4_SLIDE_WIDTH_PX = 720;
const A4_SLIDE_HEIGHT_PX = 1040;
// TODO measure instead of hardcode
const A4_SLIDE_CONTENT_HEIGHT_PX = 928;
const A4_SLIDE_CONTENT_WIDTH_PX = 656;

// 1 inch = 96 px

export type SlideDimensions = {
  width: number;
  height: number;
  contentWidth: number;
  contentHeight: number;
};

export function getSlideDimensions(
  layout: z.infer<typeof ExportThemeLayoutSchema>,
) {
  if (layout === "4x3") {
    return {
      width: SLIDE_WIDTH_PX,
      height: SLIDE_HEIGHT_PX,
      contentWidth: SLIDE_CONTENT_WIDTH_PX,
      contentHeight: SLIDE_CONTENT_HEIGHT_PX,
      aspectRatio: "4 / 3",
    };
  } else if (layout === "a4") {
    return {
      width: A4_SLIDE_WIDTH_PX,
      height: A4_SLIDE_HEIGHT_PX,
      contentWidth: A4_SLIDE_CONTENT_WIDTH_PX,
      contentHeight: A4_SLIDE_CONTENT_HEIGHT_PX,
      aspectRatio: `${A4_SLIDE_WIDTH_PX} / ${A4_SLIDE_HEIGHT_PX}`,
    };
  }
  assertUnreachable(layout);
}

export default function Slide({
  slideScale,
  children,
}: {
  slideScale: number;
  children: React.ReactNode;
}) {
  const theme = useSlideTheme();
  const slideDimensions = getSlideDimensions(theme.layout);
  return (
    <div
      className={`relative flex h-full w-full flex-col rounded-sm border shadow-md`}
      style={{
        backgroundColor: theme.colorBackground,
        color: theme.colorText,
        fontFamily: themeFontToCss(theme.fontText),
        maxWidth: slideDimensions.width,
        aspectRatio: slideDimensions.aspectRatio,
      }}
    >
      <div
        className="exportable-slide-scaled absolute inset-0"
        style={{
          transform: `scale(${slideScale})`, // Scale based on the parent width
          transformOrigin: "top left",
          width: slideDimensions.width,
          height: slideDimensions.height,
        }}
      >
        <div className="relative flex h-full w-full flex-col">{children}</div>
      </div>
    </div>
  );
}
