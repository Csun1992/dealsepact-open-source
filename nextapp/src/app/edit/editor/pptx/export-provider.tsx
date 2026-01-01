import React, { useRef, createContext, useContext, useEffect } from "react";
import { type z } from "zod";
import type {
  ExportPptxFrontendSchema,
  ExportTheme,
  FrontendExportableContent,
  SimpleRect,
  SlideLayout,
} from "~/lib/types/synced/export.types";
import MapUtil from "~/lib/utils/map-util";
import { getSlideDimensions } from "./slides/slide";
import ArrayUtil, { notNull } from "~/lib/utils/array-util";

type ExportContent = z.infer<typeof FrontendExportableContent>;

const ExportContext = createContext<{
  registerNode: (
    id: string,
    slideLayout: SlideLayout,
    content: ExportContent,
    ref: React.RefObject<HTMLElement>,
  ) => () => void;
  getExportContent: () => z.infer<typeof ExportPptxFrontendSchema>;
  theme: ExportTheme;
} | null>(null);

export const ExportProvider: React.FC<{
  theme: ExportTheme;
  children: React.ReactNode;
}> = ({ theme, children }) => {
  const nodesRef = useRef<
    {
      id: string;
      slideLayout: SlideLayout;
      content: ExportContent;
      ref: React.RefObject<HTMLElement>;
    }[]
  >([]);

  const registerNode = (
    id: string,
    slideLayout: SlideLayout,
    content: ExportContent,
    ref: React.RefObject<HTMLElement>,
  ) => {
    nodesRef.current = [
      ...nodesRef.current.filter((node) => node.id !== id),
      { id, slideLayout, content, ref },
    ];

    return () => {
      nodesRef.current = nodesRef.current.filter((node) => node.id !== id);
    };
  };

  function getExportContent(): z.infer<typeof ExportPptxFrontendSchema> {
    const slideDimensions = getSlideDimensions(theme.layout);
    const exportDataFlat = nodesRef.current
      .map(({ slideLayout, content, ref }) => {
        const exportEl = ref.current;
        const slideEl = ref.current?.closest(
          ".exportable-slide-scaled",
        ) as HTMLElement | null;
        if (exportEl == null || slideEl == null) {
          return null;
        }

        const exportElRect = exportEl.getBoundingClientRect();
        const slideElRect = slideEl.getBoundingClientRect();
        const scaleFactor = slideDimensions.width / slideElRect.width;

        const exportRect: SimpleRect = {
          x: (exportElRect.left - slideElRect.left) * scaleFactor,
          y: (exportElRect.top - slideElRect.top) * scaleFactor,
          width: exportElRect.width * scaleFactor,
          height: exportElRect.height * scaleFactor,
        };
        const data = {
          slideLayout,
          content,
          rect: exportRect,
          el: exportEl,
          slideEl,
        };

        return data;
      })
      .filter((d) => d != null);

    const bySlideNumber = MapUtil.groupBy(
      exportDataFlat,
      (d) => d.slideLayout.slideNumber,
    );

    return {
      theme: theme,
      exportSlides: ArrayUtil.sortAscending(
        Array.from(bySlideNumber.entries()),
        ([slideNumber, _slidesData]) => slideNumber,
      )
        .map(([_slideNumber, slidesData]) =>
          slidesData.length === 0
            ? null
            : {
                slideLayout: slidesData[0]!.slideLayout,
                exportNodes: slidesData
                  .map((data) =>
                    data.content == null
                      ? null
                      : {
                          content: data.content,
                          rect: data.rect,
                          el: data.el,
                          container: data.slideEl,
                        },
                  )
                  .filter(notNull)
                  // Ensure the top items appear later
                  .sort(sortByRenderingStackComparator)
                  .map((data) => ({
                    content: data.content,
                    rect: data.rect,
                  })),
              },
        )
        .filter(notNull),
      slideDimensions: {
        width: slideDimensions.width,
        height: slideDimensions.height,
      },
    };
  }

  return (
    <ExportContext.Provider value={{ theme, registerNode, getExportContent }}>
      {children}
    </ExportContext.Provider>
  );
};

export const useExport = () => {
  const context = useContext(ExportContext);
  if (!context) throw new Error("useExport must be used within ExportProvider");
  return context;
};

let idCounter = 1;

export function useExportRef<TElement extends HTMLElement>({
  slideLayout,
  content,
}: {
  slideLayout: SlideLayout;
  content: ExportContent | null;
}) {
  const idRef = useRef(idCounter++);
  const ref = useRef<TElement>(null);
  const { registerNode } = useExport();

  useEffect(() => {
    if (content == null) {
      return;
    }
    const unregister = registerNode(
      idRef.current.toString(),
      slideLayout,
      content,
      ref,
    );
    return () => unregister();
  }, [slideLayout, content, registerNode]);

  return ref;
}

export function useSlideTheme() {
  const context = useContext(ExportContext);
  if (!context) throw new Error("useExport must be used within ExportProvider");
  return context.theme;
}

interface ElementData {
  el: HTMLElement;
  container: HTMLElement;
}

function sortByRenderingStackComparator<T extends ElementData>(
  a: T,
  b: T,
): number {
  const rectA = a.el.getBoundingClientRect();
  const rectB = b.el.getBoundingClientRect();

  // Determine if the bounding boxes overlap.
  const isOverlapping =
    rectA.left < rectB.right &&
    rectA.right > rectB.left &&
    rectA.top < rectB.bottom &&
    rectA.bottom > rectB.top;

  if (isOverlapping) {
    // Determine the intersection rectangle.
    const intersectLeft = Math.max(rectA.left, rectB.left);
    const intersectTop = Math.max(rectA.top, rectB.top);
    const intersectRight = Math.min(rectA.right, rectB.right);
    const intersectBottom = Math.min(rectA.bottom, rectB.bottom);

    // Make sure the intersection has a usable area.
    if (
      intersectRight - intersectLeft > 1 &&
      intersectBottom - intersectTop > 1
    ) {
      // Pick a point inside the intersection (offset by 1px).
      const x = intersectLeft + 1;
      const y = intersectTop + 1;
      const topEls = document
        .elementsFromPoint(x, y)
        .filter((el) => a.container.contains(el));

      const aClosestIndexx = topEls.findIndex((topEl) => topEl?.contains(a.el));
      const bClosestIndexx = topEls.findIndex((topEl) => topEl?.contains(b.el));
      const aClosestIndex = aClosestIndexx === -1 ? null : aClosestIndexx;
      const bClosestIndex = bClosestIndexx === -1 ? null : bClosestIndexx;

      // Check which element (or one of its descendants) is rendered on top.
      if (
        aClosestIndex != null &&
        (bClosestIndex == null || aClosestIndex < bClosestIndex)
      ) {
        // a.el is on top of b.el so b should come first (i.e. lower in the stack).
        return 1;
      } else if (
        bClosestIndex != null &&
        (aClosestIndex == null || bClosestIndex < aClosestIndex)
      ) {
        return -1;
      }
      // If neither contains the elementFromPoint result, fall through to document order.
    }
  }

  // Fallback to document order.
  // Using compareDocumentPosition:
  // If b follows a in the document, then a is earlier (and considered lower).
  if (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING) {
    return -1;
  } else {
    return 1;
  }
}
