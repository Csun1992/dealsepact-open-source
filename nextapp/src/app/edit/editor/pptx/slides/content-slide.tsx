import React from "react";
import LayoutContent from "./layout-content";
import Slide from "./slide";
import { SlideHeaderAndFooterWrapper } from "./slide-header-footer-wrapper";
import {
  HORIZONTAL_GAP_BETWEEN_CONTENT_AND_IMAGES_PX,
  type LayoutSlide,
  type LayoutSlideImageBelow,
  type LayoutSlideImageBeside,
  type LayoutSlideNoImages,
  MIN_GAP_BETWEEN_IMAGES_PX,
  VERTICAL_GAP_BETWEEN_CONTENT_AND_IMAGES_PX,
  VERTICAL_PADDING_BELOW_IMAGES_PX,
} from "../layout-calculator";
import ExportableImage from "./slide-content/exportable-image";
import { assertUnreachable } from "~/lib/utils/utils";
import { cn } from "~/app/_clientside/utils/style-util";

type ContentSlideProps = {
  layoutSlide: LayoutSlide;
  slideNumber: number;
  slideScale: number;
  onSourceClicked: (sourceId: number) => void;
};

export default function ContentSlide(props: {
  layoutSlide: LayoutSlide;
  slideNumber: number;
  slideScale: number;
  onSourceClicked: (sourceId: number) => void;
}) {
  const { layoutSlide, slideNumber, slideScale } = props;
  let content;
  if (layoutSlide.layout === "no-image") {
    content = <SlideContentNoImage {...props} layoutSlide={layoutSlide} />;
  } else if (layoutSlide.layout === "image-beside") {
    content = <SlideContentImageBeside {...props} layoutSlide={layoutSlide} />;
  } else if (layoutSlide.layout === "image-below") {
    content = <SlideContentImageBelow {...props} layoutSlide={layoutSlide} />;
  } else {
    assertUnreachable(layoutSlide);
  }
  return (
    <Slide slideScale={slideScale}>
      <SlideHeaderAndFooterWrapper slideNumber={slideNumber}>
        {content}
      </SlideHeaderAndFooterWrapper>
    </Slide>
  );
}

interface SlideContentNoImageProps extends ContentSlideProps {
  layoutSlide: LayoutSlideNoImages;
}
function SlideContentNoImage({
  layoutSlide,
  slideNumber,
  onSourceClicked,
}: SlideContentNoImageProps) {
  const headerLayoutItems = layoutSlide.items.filter(
    (item) => item.type === "title",
  );
  const otherLayoutItems = layoutSlide.items.filter(
    (item) => item.type !== "title",
  );

  return (
    <>
      <div className="flex h-full w-full flex-col">
        <div className="w-full">
          {headerLayoutItems.map((item, itemIdx) => (
            <LayoutContent
              key={itemIdx}
              item={item}
              slideNumber={slideNumber}
              onSourceClicked={onSourceClicked}
            />
          ))}
        </div>
        <div className="flex w-full flex-1 flex-col justify-center">
          <div className="w-full">
            {otherLayoutItems.map((item, itemIdx) => (
              <LayoutContent
                key={itemIdx}
                item={item}
                slideNumber={slideNumber}
                onSourceClicked={onSourceClicked}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

interface SlideContentImageBesideProps extends ContentSlideProps {
  layoutSlide: LayoutSlideImageBeside;
}
function SlideContentImageBeside({
  layoutSlide,
  slideNumber,
  onSourceClicked,
}: SlideContentImageBesideProps) {
  const headerLayoutItems = layoutSlide.items.filter(
    (item) => item.type === "title",
  );
  const otherLayoutItems = layoutSlide.items.filter(
    (item) => item.type !== "title",
  );

  return (
    <div className="flex h-full w-full flex-col">
      <div className="w-full">
        {headerLayoutItems.map((item, itemIdx) => (
          <LayoutContent
            key={itemIdx}
            item={item}
            slideNumber={slideNumber}
            onSourceClicked={onSourceClicked}
          />
        ))}
      </div>
      <div className="w-full flex-1">
        <div
          className={cn(
            "flex h-full w-full",
            layoutSlide.imageLocation === "right"
              ? "flex-row"
              : "flex-row-reverse",
          )}
          style={{ gap: HORIZONTAL_GAP_BETWEEN_CONTENT_AND_IMAGES_PX }}
        >
          <div
            style={{ width: layoutSlide.contentWidth }}
            className="flex flex-col justify-center"
          >
            {otherLayoutItems.map((item, itemIdx) => (
              <LayoutContent
                key={itemIdx}
                item={item}
                slideNumber={slideNumber}
                onSourceClicked={onSourceClicked}
              />
            ))}
          </div>
          <div
            className="flex h-full flex-1 flex-col justify-center"
            style={{ gap: MIN_GAP_BETWEEN_IMAGES_PX }}
          >
            {layoutSlide.images.map((image) => (
              <ExportableImage
                key={image.id}
                slideLayout={{
                  slideNumber,
                  slideType: "content",
                }}
                content={{
                  backendConversionType: "convert-project-image",
                  imageId: image.id,
                  objectFit: "contain",
                }}
                alt={""}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface SlideContentImageBelowProps extends ContentSlideProps {
  layoutSlide: LayoutSlideImageBelow;
}
function SlideContentImageBelow({
  layoutSlide,
  slideNumber,
  onSourceClicked,
}: SlideContentImageBelowProps) {
  const headerLayoutItems = layoutSlide.items.filter(
    (item) => item.type === "title",
  );
  const otherLayoutItems = layoutSlide.items.filter(
    (item) => item.type !== "title",
  );

  return (
    <>
      <div className="flex h-full w-full flex-col">
        <div className="w-full">
          {headerLayoutItems.map((item, itemIdx) => (
            <LayoutContent
              key={itemIdx}
              item={item}
              slideNumber={slideNumber}
              onSourceClicked={onSourceClicked}
            />
          ))}
        </div>
        <div className="flex w-full flex-1 flex-col justify-center">
          <div className="w-full">
            {otherLayoutItems.map((item, itemIdx) => (
              <LayoutContent
                key={itemIdx}
                item={item}
                slideNumber={slideNumber}
                onSourceClicked={onSourceClicked}
              />
            ))}
          </div>
          <div style={{ height: VERTICAL_GAP_BETWEEN_CONTENT_AND_IMAGES_PX }} />
          <div className="relative w-full flex-1 flex-row">
            <div className="absolute inset-0 h-full w-full">
              <div
                className="flex h-full max-h-full flex-row justify-around"
                style={{ gap: MIN_GAP_BETWEEN_IMAGES_PX }}
              >
                {layoutSlide.images.map((image) => (
                  <ExportableImage
                    key={image.id}
                    className="h-full"
                    slideLayout={{
                      slideNumber,
                      slideType: "content",
                    }}
                    content={{
                      backendConversionType: "convert-project-image",
                      imageId: image.id,
                      objectFit: "contain",
                    }}
                    alt={""}
                  />
                ))}
              </div>
            </div>
          </div>
          <div style={{ height: VERTICAL_PADDING_BELOW_IMAGES_PX }} />
        </div>
      </div>
    </>
  );
}
