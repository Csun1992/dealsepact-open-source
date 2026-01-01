import {
  type FontWeightSchema,
  type ExportableTextV2Schema,
  type SlideLayout,
  themeFontToCss,
} from "~/lib/types/synced/export.types";
import { useExportRef } from "../../export-provider";
import { type z } from "zod";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import { RehypeInlineSource } from "./inline-source";
import { cn } from "~/app/_clientside/utils/style-util";

type ExportableTextProps = {
  slideLayout: SlideLayout;
  exportData: z.infer<typeof ExportableTextV2Schema>;
  onSourceClicked: (sourceId: number) => void;
  className?: string;
};

function fontWeightToNumerical(weight: z.infer<typeof FontWeightSchema>) {
  return {
    normal: 400,
    bold: 700,
  }[weight];
}

const CSS_PIXELS_PER_INCH = 96;
const PT_PER_INCH = 72;

function ptToCssPixels(pt: number) {
  return (pt / PT_PER_INCH) * CSS_PIXELS_PER_INCH;
}

export default function ExportableText({
  slideLayout,
  exportData,
  onSourceClicked,
  className,
}: ExportableTextProps) {
  const exportRef = useExportRef<HTMLDivElement>({
    slideLayout,
    content: {
      ...exportData,
      text: exportData.text.replaceAll(/<sup>.*?<\/sup>/g, ""),
    },
  });

  const paragraphSpaceAfter = ptToCssPixels(
    exportData.paragraphSpaceAfter ?? 8,
  );

  return (
    <div
      ref={exportRef}
      className={cn("list-indent", className)}
      style={{
        fontSize: ptToCssPixels(exportData.fontSize),
        lineHeight: 1.25,
        fontFamily: themeFontToCss(exportData.font),
        color: exportData.color,
        fontWeight: fontWeightToNumerical(exportData.fontWeight),
        backgroundColor: exportData.backgroundColor,
        paddingTop:
          exportData.padding?.top && ptToCssPixels(exportData.padding.top),
        paddingRight:
          exportData.padding?.right && ptToCssPixels(exportData.padding.right),
        paddingBottom:
          exportData.padding?.bottom &&
          ptToCssPixels(exportData.padding.bottom),
        paddingLeft:
          exportData.padding?.left && ptToCssPixels(exportData.padding.left),
        textAlign: exportData.textAlignment,
      }}
    >
      <ReactMarkdown
        rehypePlugins={[rehypeRaw]}
        components={{
          p: ({ node: _node, ...props }) => (
            <p {...props} style={{ marginBottom: paragraphSpaceAfter }} />
          ),
          li: ({ node: _node, ...props }) => (
            <li {...props} style={{ marginBottom: paragraphSpaceAfter }} />
          ),
          sup: ({ node: _node, ...props }) => (
            <RehypeInlineSource childProps={props} onClick={onSourceClicked} />
          ),
        }}
      >
        {exportData.text}
      </ReactMarkdown>
    </div>
  );
}
