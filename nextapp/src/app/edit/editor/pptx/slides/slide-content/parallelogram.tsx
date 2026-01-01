import React, { useRef, useState, useEffect, type CSSProperties } from "react";
import { useExportRef } from "../../export-provider";
import { cn } from "~/app/_clientside/utils/style-util";
import { type SlideLayout } from "~/lib/types/synced/export.types";

interface ParallelogramProps {
  /** Whether to show the slanted left edge */
  left?: boolean;
  /** Whether to show the slanted right edge */
  right?: boolean;
  /** Number of pixels to skew. Positive or negative */
  skew: number;
  color: string;
  /**
   * Tailwind (or any) class names, e.g. "w-48 h-12 bg-blue-500"
   * NOTE: Make sure you include some w-, h-, and bg- classes here
   */
  className?: string;
  /**
   * Inline styles
   */
  style?: CSSProperties;
}

export default function Parallelogram({
  color,
  left = true,
  right = true,
  skew = 20,
  className = "",
  style = {},
}: ParallelogramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (containerRef.current) {
      const { offsetWidth, offsetHeight } = containerRef.current;
      setDimensions({ width: offsetWidth, height: offsetHeight });
    }
    // If you need to react to window resizing, you'd do so here or with a ResizeObserver
  }, []);

  const { width: measuredWidth, height } = dimensions;
  const width = right ? measuredWidth - Math.abs(skew) : measuredWidth;

  // If we haven't measured or there's no dimension, skip clipping
  let clipPath = "none";

  if (width > 0 && height > 0) {
    // If both sides are false, it's a rectangle
    if (!left && !right) {
      clipPath = "polygon(0 0, 100% 0, 100% 100%, 0 100%)";
    } else {
      const topLeftX = left ? Math.max(skew, 0) : 0;
      const topRightX = right ? Math.max(width + skew, width) : width;

      // If you prefer to shift the bottom corners, do that here:
      const bottomLeftX = left ? Math.max(-skew, 0) : 0;
      const bottomRightX = right ? Math.max(width - skew, width) : width;

      clipPath = `polygon(
        ${topLeftX}px 0px,
        ${topRightX}px 0px,
        ${bottomRightX}px ${height}px,
        ${bottomLeftX}px ${height}px
      )`;
    }
  }

  return (
    <div
      ref={containerRef}
      className={cn("block", className)}
      style={{
        ...style,
        // Apply the clip-path to this block-level container
        clipPath,
        WebkitClipPath: clipPath,
        backgroundColor: color,
      }}
    />
  );
}

interface ExportableParallelogramProps extends ParallelogramProps {
  slideLayout: SlideLayout;
  exportRefClassname?: string;
}

export function ExportableParallelogram({
  slideLayout,
  exportRefClassname = "w-fit",
  ...props
}: ExportableParallelogramProps) {
  const exportRef = useExportRef<HTMLDivElement>({
    slideLayout,
    content: {
      skew: props.skew,
      left: props.left ?? true,
      right: props.right ?? true,
      color: props.color,
    },
  });

  return (
    <div ref={exportRef} className={exportRefClassname}>
      <Parallelogram {...props} />
    </div>
  );
}
