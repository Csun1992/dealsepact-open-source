import { assertUnreachable } from "~/lib/utils/utils";
import { type LayoutItem } from "../pptx-editor.types";
import { SectionHeader, SubSectionHeader } from "./slide-content/headers";
import { SlideContent } from "./slide-content/slide-content";

export default function LayoutContent({
  item,
  slideNumber,
  onSourceClicked,
}: {
  item: LayoutItem;
  slideNumber: number;
  onSourceClicked: (sourceId: number) => void;
}) {
  if (item.type == "title") {
    return (
      <SectionHeader
        text={item.content}
        slideLayout={{ slideType: "content", slideNumber }}
      />
    );
  }
  if (item.type == "subsection") {
    return (
      <div>
        {item.subsection.title != null && (
          <SubSectionHeader
            text={item.subsection.title}
            slideNumber={slideNumber}
          />
        )}
        {item.subsection.contents.map((content, contentIdx) => (
          <SlideContent
            key={contentIdx}
            content={content}
            slideNumber={slideNumber}
            onSourceClicked={onSourceClicked}
          />
        ))}
      </div>
    );
  }

  assertUnreachable(item);
}
