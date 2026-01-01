import { type SlideContentProps } from "./slide-content";
import ExportableText from "./exportable-text";
import { useSlideTheme } from "../../pptx-editor-utils";

export default function MarkdownSlideContent({
  content,
  onSourceClicked,
  slideNumber,
}: SlideContentProps) {
  const theme = useSlideTheme();
  return (
    <ExportableText
      slideLayout={{ slideType: "content", slideNumber }}
      exportData={{
        text: content.content,
        fontSize: 13,
        color: "#000000",
        font: theme.fontText,
        fontWeight: "normal",
      }}
      onSourceClicked={onSourceClicked}
    />
  );
}
