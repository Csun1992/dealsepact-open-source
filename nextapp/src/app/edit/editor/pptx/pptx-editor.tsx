"use client";

import type { Image, Project } from "@prisma/client";
import { useEffect, useRef, useState } from "react";
import { type GenDocSectionTypedFields } from "~/lib/types/gen-doc-section";
import { getScrollableParent } from "~/app/_clientside/utils/dom-manipulation";
import { sleep } from "~/lib/utils/utils";
import { getEditorSlideSectionClassName } from "~/frontend/components/toast-ui-editor/editor-dom-manipulation";
import { type LayoutItem } from "./pptx-editor.types";
import Logger from "~/app/_clientside/utils/logger";
import ContentSlide from "./slides/content-slide";
import CoverSlide from "./slides/cover-slide";
import DisclaimerSlide from "./slides/disclaimer-slide";
import useMeasure from "~/app/_clientside/hooks/use-measure";
import calculateLayout, { type LayoutSlide } from "./layout-calculator";
import { useSearchParams } from "next/navigation";
import ContactSlide from "./slides/contact-slide";
import TableOfContentsSlide from "./slides/table-of-contents-slide";
import { useSlideTheme } from "./export-provider";
import { getSlideDimensions } from "./slides/slide";

function useIsImageLayoutEnabled(): boolean {
  const searchParams = useSearchParams();
  return searchParams.get("layout") === "image";
}

const useGoogleFont = (fonts: { name: string; weights?: number[] }[]) => {
  useEffect(() => {
    if (!fonts.length) return;

    const fontParams = fonts
      .map(({ name, weights }) => {
        const formattedName = name.replace(/\s+/g, "+"); // Convert spaces to '+'
        return weights
          ? `family=${formattedName}:wght@${weights.join(";")}`
          : `family=${formattedName}`;
      })
      .join("&");

    const link = document.createElement("link");
    link.href = `https://fonts.googleapis.com/css2?${fontParams}&display=swap`;
    link.rel = "stylesheet";
    document.head.appendChild(link);

    return () => {
      document.head.removeChild(link);
    };
  }, [fonts]);
};

export default function PptxEditor({
  genDocSections,
  images,
  onSourceClicked,
  onSectionScrolledIntoView,
}: {
  project: Project;
  genDocSections: GenDocSectionTypedFields[];
  images: Image[];
  onSourceClicked: (source: { fileId: number; pageNum?: number }) => void;
  onSectionScrolledIntoView: (sectionId: number) => void;
}) {
  useGoogleFont([
    { name: "Aptos", weights: [400, 700] },
    { name: "EB Garamond", weights: [400, 700] },
  ]);
  const theme = useSlideTheme();
  const slideDimensions = getSlideDimensions(theme.layout);
  const slidesContainerRef = useRef<HTMLDivElement | null>(null);
  const [slideScale, setSlideScale] = useState(1);
  const observedNodes = useRef<Set<Element>>(new Set());
  const slidesRef = useRef<
    { slideNumber: number; htmlId: string; section: GenDocSectionTypedFields }[]
  >([]);

  const renderItems: LayoutItem[] = genDocSections
    .map((section) => [
      {
        type: "title" as const,
        content: section.title,
        id: `section-title-${section.id}`,
        section,
      },
      ...(section.structured_content ?? []).map(
        (subsection, subsectionIdx) => ({
          type: "subsection" as const,
          subsection,
          id: `subsection-${section.id}-${subsectionIdx}`,
          section,
        }),
      ),
    ])
    .flat();

  const isImageLayoutEnabled = useIsImageLayoutEnabled();
  const { measure, MeasurementContainer } = useMeasure();
  const layoutCountRef = useRef(0);
  const [slides, setSlides] = useState<LayoutSlide[] | null>(null);
  useEffect(() => {
    const layoutCallIdx = layoutCountRef.current++;
    setSlides(null);
    void (async () => {
      const layedOutSlides = await calculateLayout(
        renderItems,
        images,
        measure,
        { applyImages: isImageLayoutEnabled },
        slideDimensions,
      );
      if (layoutCountRef.current - 1 !== layoutCallIdx) {
        return;
      }
      setSlides(layedOutSlides);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [measure, JSON.stringify(renderItems)]);

  useEffect(() => {
    const updateScale = () => {
      if (slidesContainerRef.current) {
        const parentWidth = slidesContainerRef.current.offsetWidth;
        setSlideScale(Math.min(parentWidth / slideDimensions.width, 1));
      }
    };

    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const scrollParent = getScrollableParent(slidesContainerRef.current);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries.find((entry) => entry.isIntersecting);
        if (visibleEntry) {
          const visibleSection = slidesRef.current.find(
            (slideRef) => slideRef.htmlId === visibleEntry.target.id,
          );
          if (visibleSection) {
            onSectionScrolledIntoView(visibleSection.section.id);
          }
        }
      },
      {
        root: scrollParent,
        rootMargin: `${-((scrollParent?.clientHeight ?? 1) - 1) / 2}px 0px ${-((scrollParent?.clientHeight ?? 1) - 1) / 2}px 0px`,
        threshold: 0.0,
      },
    );

    Array.from(slidesContainerRef.current?.children ?? []).forEach(
      (element) => {
        observedNodes.current.add(element);
        intersectionObserver.observe(element);
      },
    );

    const mutationObserverCallback = () => {
      slidesRef.current.forEach((slideRef) => {
        const element = document.getElementById(slideRef.htmlId);
        if (element && !observedNodes.current.has(element)) {
          observedNodes.current.add(element);
          intersectionObserver.observe(element);
        }
      });

      for (const element of observedNodes.current) {
        if (element && !document.body.contains(element)) {
          intersectionObserver.unobserve(element);
          observedNodes.current.delete(element);
        }
      }
    };
    const mutationObserver = new MutationObserver(mutationObserverCallback);

    void (async () => {
      while (slidesContainerRef.current == null) {
        await sleep(50);
      }
      mutationObserver.observe(slidesContainerRef.current, {
        childList: true,
        subtree: true,
      });
      mutationObserverCallback();
    })();

    return () => {
      mutationObserver.disconnect();
      intersectionObserver.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tableOfContents = [];
  const NUM_SLIDES_BEFORE_TABLE_OF_CONTENTS = 2;
  const FIRST_SLIDE_AFTER_TABLE_OF_CONTENTS =
    NUM_SLIDES_BEFORE_TABLE_OF_CONTENTS + 2;
  let currentSectionId = null;
  for (const [idx, slide] of (slides ?? []).entries()) {
    if (slide.section.id !== currentSectionId) {
      currentSectionId = slide.section.id;
      tableOfContents.push({
        title: slide.section.title,
        slideNumber: idx + FIRST_SLIDE_AFTER_TABLE_OF_CONTENTS,
      });
    }
  }

  slidesRef.current = [];
  return (
    <div>
      <div ref={slidesContainerRef} style={{ maxWidth: slideDimensions.width }}>
        <div className="py-4">
          <CoverSlide slideScale={slideScale} slideNumber={1} />
        </div>
        <div className="py-4">
          <DisclaimerSlide slideScale={slideScale} slideNumber={2} />
        </div>
        <div className="py-4">
          <TableOfContentsSlide
            slideScale={slideScale}
            slideNumber={3}
            tableOfContents={tableOfContents}
          />
        </div>
        {(slides ?? [])
          .filter((slide) => slide.items.length > 0)
          .map((slide, slideIdx) => {
            const slideNumber = slideIdx + FIRST_SLIDE_AFTER_TABLE_OF_CONTENTS;
            const htmlId = `slide-${slideNumber}`;
            const section = slide.section;
            slidesRef.current.push({
              htmlId,
              slideNumber,
              section,
            });
            return (
              <div
                key={slideIdx}
                id={htmlId}
                className={`text-md py-4 ${getEditorSlideSectionClassName(section.id)}`}
              >
                <ContentSlide
                  layoutSlide={slide}
                  slideNumber={slideNumber}
                  slideScale={slideScale}
                  onSourceClicked={(sourceId) => {
                    const source = section.sources.find(
                      (s) => s.sourceID === sourceId,
                    );
                    if (source == null) {
                      Logger.error(
                        "pptx-editor-missing-source-on-source-click",
                        {
                          logData: {
                            sourceId,
                            sources: section.sources,
                            sectionId: section.id,
                          },
                        },
                      );
                      return;
                    }
                    onSourceClicked(source);
                  }}
                />
              </div>
            );
          })}
        <div className="py-4">
          <ContactSlide
            slideScale={slideScale}
            slideNumber={
              (slides ?? []).length + FIRST_SLIDE_AFTER_TABLE_OF_CONTENTS
            }
          />
        </div>
      </div>
      <div>{<MeasurementContainer />}</div>
    </div>
  );
}
