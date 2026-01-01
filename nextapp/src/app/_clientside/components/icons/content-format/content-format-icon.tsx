import { type SectionContentFormatType } from "~/lib/types/default-outline";
import ContentFormatTableIcon from "./table";
import ContentFormatParagraphsIcon from "./paragraphs";
import ContentFormatBulletPointsIcon from "./bullet-point";
import ContentFormatLineChartIcon from "./line-chart";
import ContentFormatBarChartIcon from "./bar-chart";
import ContentFormatPieChartIcon from "./pie-chart";

export default function ContentFormatIcon({
  format,
  className,
}: {
  format: SectionContentFormatType;
  className?: string;
}) {
  switch (format) {
    case "table":
      return <ContentFormatTableIcon className={className} />;
    case "paragraphs":
      return <ContentFormatParagraphsIcon className={className} />;
    case "bullet points":
      return <ContentFormatBulletPointsIcon className={className} />;
    case "line chart":
      return <ContentFormatLineChartIcon className={className} />;
    case "bar chart":
      return <ContentFormatBarChartIcon className={className} />;
    case "pie chart":
      return <ContentFormatPieChartIcon className={className} />;
    default:
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const _exhaustiveCheck: never = format;
      return null;
  }
}
