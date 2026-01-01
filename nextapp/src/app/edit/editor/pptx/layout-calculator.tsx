import { type Image } from "@prisma/client";
import { type LayoutItem } from "./pptx-editor.types";
import LayoutContent from "./slides/layout-content";
import { type Dimensions } from "~/app/_clientside/hooks/use-measure";
import { type GenDocSectionTypedFields } from "~/lib/types/gen-doc-section";
import ArrayUtil from "~/lib/utils/array-util";
import { type SlideDimensions } from "./slides/slide";

type LayoutSlideBase = {
  items: LayoutItem[];
  section: GenDocSectionTypedFields;
};

export interface LayoutSlideNoImages extends LayoutSlideBase {
  layout: "no-image";
}

export interface LayoutSlideImageBeside extends LayoutSlideBase {
  layout: "image-beside";
  imageLocation: "right" | "left";
  images: Image[];
  contentWidth: number;
}

export interface LayoutSlideImageBelow extends LayoutSlideBase {
  layout: "image-below";
  images: Image[];
}

export type LayoutSlide =
  | LayoutSlideNoImages
  | LayoutSlideImageBeside
  | LayoutSlideImageBelow;

async function findPerfectWidth(params: {
  measure: (width: number) => Promise<{ height: number }>;
  minWidth: number;
  maxWidth: number;
  maxHeight: number;
}): Promise<number> {
  const { measure, minWidth, maxWidth, maxHeight } = params;
  let low = minWidth;
  let high = maxWidth;
  let bestWidth = maxWidth; // default to maxWidth in case no smaller width qualifies

  while (low <= high) {
    if (high - low < 0.1) {
      break;
    }
    const mid = (low + high) / 2;
    const { height } = await measure(mid);
    // If the measured height exceeds maxHeight, the width is too narrow.
    // Therefore, search in the upper half.
    if (height > maxHeight) {
      low = mid + 1;
    } else {
      // Otherwise, the width fits, so record it and try to see if a narrower width also fits.
      bestWidth = mid;
      high = mid - 1;
    }
  }

  return bestWidth;
}

function getImageOnBottomLayoutSlide(
  slide: LayoutSlide,
  images: Image[],
  itemSizes: Map<string, Dimensions>,
  slideDimensions: SlideDimensions,
): LayoutSlide {
  const existingItemsHeight = ArrayUtil.sum(
    slide.items.map((item) => itemSizes.get(item.id)!.height),
  );
  const imageAreaHeight =
    slideDimensions.contentHeight -
    VERTICAL_GAP_BETWEEN_CONTENT_AND_IMAGES_PX -
    VERTICAL_PADDING_BELOW_IMAGES_PX -
    existingItemsHeight;
  const imageAreaWidth = slideDimensions.contentWidth;

  const appliedImages: Image[] = [];
  let appliedWidth = 0;

  for (const image of sortAndFilterImagesForSlide(slide.section.title, images, {
    width: imageAreaWidth,
    height: imageAreaHeight,
  })) {
    const scale = image.height / imageAreaHeight;

    const UPSCALING_LIMIT = 1.5;
    if (image.height * UPSCALING_LIMIT < imageAreaHeight) {
      continue;
    }

    const scaledWidth = image.width / scale;
    const spacingNeeded =
      appliedImages.length === 0 ? 0 : MIN_GAP_BETWEEN_IMAGES_PX;

    if (appliedWidth + scaledWidth + spacingNeeded > imageAreaWidth) {
      continue;
    }

    appliedImages.push(image);
    appliedWidth += scaledWidth + spacingNeeded;
  }

  if (appliedImages.length === 0) {
    return slide;
  }

  return {
    section: slide.section,
    items: slide.items,
    layout: "image-below",
    images: appliedImages,
  };
}

function sortAndFilterImagesForSlide(
  sectionType: string,
  images: Image[],
  imageArea: { width: number; height: number },
): Image[] {
  const suitableImages = ArrayUtil.sortAscending(images, (image) => {
    const aspectRatioDifference = Math.abs(
      imageArea.width / imageArea.height - image.width / image.height,
    );

    return aspectRatioDifference;
  });

  return suitableImages;
}

export const HORIZONTAL_GAP_BETWEEN_CONTENT_AND_IMAGES_PX = 72;
export const VERTICAL_GAP_BETWEEN_CONTENT_AND_IMAGES_PX = 36;
export const VERTICAL_PADDING_BELOW_IMAGES_PX = 12;
export const MIN_GAP_BETWEEN_IMAGES_PX = 6;
type LayoutState = {
  lastBesideImageLocation: "right" | "left" | null;
};
async function getSlideWithImages(
  slide: LayoutSlide,
  images: Image[],
  measure: (
    render: () => React.ReactNode,
    containerWidth: number,
  ) => Promise<Dimensions>,
  availableHeight: number,
  itemSizes: Map<string, Dimensions>,
  layoutState: LayoutState,
  slideDimensions: SlideDimensions,
): Promise<LayoutSlide> {
  const hasTable = slide.items.some(
    (item) =>
      item.type === "subsection" &&
      item.subsection.contents.some((content) => content.format === "table"),
  );
  const shouldLayoutVertically = hasTable;

  if (shouldLayoutVertically) {
    return getImageOnBottomLayoutSlide(
      slide,
      images,
      itemSizes,
      slideDimensions,
    );
  }

  const layoutItemsToMeasure = [...slide.items];
  const contentWidth = await findPerfectWidth({
    minWidth: slideDimensions.contentWidth / 2,
    maxWidth: slideDimensions.contentWidth,
    maxHeight: slideDimensions.contentWidth,
    measure: async (width) =>
      await measure(
        () => (
          <div className="flex w-full flex-1 flex-col justify-center">
            <div className="w-full">
              {layoutItemsToMeasure.map((item) => (
                <LayoutContent
                  key={item.id}
                  item={item}
                  slideNumber={0}
                  onSourceClicked={() => null}
                />
              ))}
            </div>
          </div>
        ),
        width,
      ),
  });

  const imageAreaWidth =
    slideDimensions.contentWidth -
    contentWidth -
    HORIZONTAL_GAP_BETWEEN_CONTENT_AND_IMAGES_PX;
  const appliedImages: Image[] = [];
  let appliedHeight = 0;
  for (const image of sortAndFilterImagesForSlide(slide.section.title, images, {
    width: imageAreaWidth,
    height: availableHeight,
  })) {
    const scale = image.width / imageAreaWidth;

    const UPSCALING_LIMIT = 1.5;
    if (image.width * UPSCALING_LIMIT < imageAreaWidth) {
      continue;
    }

    const scaledHeight = image.height / scale;
    const spacingNeeded =
      appliedImages.length === 0 ? 0 : MIN_GAP_BETWEEN_IMAGES_PX;

    if (appliedHeight + scaledHeight + spacingNeeded > availableHeight) {
      continue;
    }

    appliedImages.push(image);
    appliedHeight += scaledHeight + spacingNeeded;
  }

  if (appliedImages.length === 0) {
    return slide;
  }

  const imageLocation =
    layoutState.lastBesideImageLocation === "left" ||
    layoutState.lastBesideImageLocation === null
      ? "right"
      : "left";
  layoutState.lastBesideImageLocation = imageLocation;
  return {
    section: slide.section,
    items: slide.items,
    layout: "image-beside",
    imageLocation,
    images: appliedImages,
    contentWidth,
  };
}

export default async function calculateLayout(
  renderItems: LayoutItem[],
  images: Image[],
  measure: (
    render: () => React.ReactNode,
    containerWidth: number,
  ) => Promise<Dimensions>,
  { applyImages }: { applyImages: boolean },
  slideDimensions: SlideDimensions,
): Promise<LayoutSlide[]> {
  if (renderItems.length === 0) {
    return [];
  }
  const layoutState: LayoutState = {
    lastBesideImageLocation: null,
  };
  const itemSizes = new Map<string, Dimensions>();
  let usableImages = [...images];
  const layedOutSlides = [];

  let currentSlide: LayoutSlide = {
    section: renderItems[0]!.section,
    items: [],
    layout: "no-image",
  };
  let currentSlideHeight = 0;
  for (const item of renderItems) {
    const size = await measure(
      () => (
        <LayoutContent
          item={item}
          slideNumber={0}
          onSourceClicked={() => null}
        />
      ),
      slideDimensions.contentWidth,
    );
    itemSizes.set(item.id, size);
    const hasOnlyTitle =
      currentSlide.items.length === 1 &&
      currentSlide.items[0]!.type === "title";
    const isNewSection =
      currentSlide.items.length > 0 &&
      item.section.id != currentSlide.items.at(-1)!.section.id;
    const hasItemsButNoSpaceForCurrentItem =
      currentSlide.items.length > 0 &&
      !hasOnlyTitle &&
      size.height + currentSlideHeight >= slideDimensions.contentHeight;
    if (hasItemsButNoSpaceForCurrentItem || isNewSection) {
      // Finish this slide
      const remainingHeightFraction =
        (slideDimensions.contentHeight - currentSlideHeight) /
        slideDimensions.contentHeight;
      const APPLY_IMAGES_THRESHOLD_FRACTION = 0.2;
      const hasNonImageCompatibleElements = currentSlide.items.some(
        (item) =>
          item.type === "subsection" &&
          item.subsection.contents.some((content) =>
            ["line chart", "bar chart"].includes(content.format),
          ),
      );
      if (
        applyImages &&
        !hasNonImageCompatibleElements &&
        remainingHeightFraction > APPLY_IMAGES_THRESHOLD_FRACTION
      ) {
        const reservedHeight = ArrayUtil.sum(
          currentSlide.items.map((item) =>
            item.type !== "title" ? 0 : itemSizes.get(item.id)!.height,
          ),
        );
        const availableHeight = slideDimensions.contentHeight - reservedHeight;
        const maybeImageSlide = await getSlideWithImages(
          currentSlide,
          usableImages,
          measure,
          availableHeight,
          itemSizes,
          layoutState,
          slideDimensions,
        );
        const appliedImageIdSet = new Set(
          ("images" in maybeImageSlide ? maybeImageSlide.images : []).map(
            (image) => image.id,
          ),
        );
        usableImages = usableImages.filter(
          (image) => !appliedImageIdSet.has(image.id),
        );
        currentSlide = maybeImageSlide;
      }

      layedOutSlides.push(currentSlide);
      currentSlideHeight = 0;
      currentSlide = {
        section: item.section,
        items: [],
        layout: "no-image",
      };
    }

    currentSlideHeight += size.height;
    currentSlide.items.push(item);
  }

  layedOutSlides.push(currentSlide);
  return layedOutSlides;
}
