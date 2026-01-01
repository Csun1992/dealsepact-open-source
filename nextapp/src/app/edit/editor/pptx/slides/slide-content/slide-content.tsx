import { type z } from "zod";
import { assertUnreachable } from "~/lib/utils/utils";
import { type GenDocSectionStructuredContentSubsectionContentSchema } from "~/lib/types/gen-doc-section";
import TableSlideContent from "./format-table-slide-content";
import ChartJsSlideContent from "./chart-js-slide-content";
import MarkdownSlideContent from "./format-markdown-slide-content";

export type SlideContentProps = {
  content: z.infer<
    typeof GenDocSectionStructuredContentSubsectionContentSchema
  >;
  slideNumber: number;
  onSourceClicked: (sourceId: number) => void;
};

export function SlideContent(props: SlideContentProps) {
  switch (props.content.format) {
    case "table":
      return <TableSlideContent {...props} />;
    case "paragraphs":
      return <MarkdownSlideContent {...props} />;
    case "bullet points":
      return <MarkdownSlideContent {...props} />;
    case "line chart":
      return <ChartJsSlideContent {...props} />;
    case "bar chart":
      return <ChartJsSlideContent {...props} />;
    case "pie chart":
      return <ChartJsSlideContent {...props} />;
    default:
      assertUnreachable(props.content.format);
  }
}
