import { type SlideLayout } from "~/lib/types/synced/export.types";
import { useSlideTheme } from "../export-provider";
import Slide from "./slide";
import ExportableText from "./slide-content/exportable-text";
import { SlideHeaderAndFooterWrapper } from "./slide-header-footer-wrapper";
import { SectionHeader } from "./slide-content/headers";

export type TableOfContentsItem = {
  title: string;
  slideNumber: number;
};

export default function TableOfContentsSlide({
  tableOfContents,
  slideNumber,
  slideScale,
}: {
  slideNumber: number;
  slideScale: number;
  tableOfContents: TableOfContentsItem[];
}) {
  const theme = useSlideTheme();
  const slideLayout: SlideLayout = { slideNumber, slideType: "content" };

  return (
    <Slide slideScale={slideScale}>
      <SlideHeaderAndFooterWrapper slideNumber={slideNumber} showLogo>
        <div className="flex h-full flex-1 flex-col">
          <SectionHeader text="Table of Contents" slideLayout={slideLayout} />
          <div className="flex flex-1 flex-col justify-evenly py-6">
            {tableOfContents.map(({ title, slideNumber }) => (
              <div
                key={slideNumber}
                className="flex w-full flex-row justify-between"
              >
                <ExportableText
                  slideLayout={slideLayout}
                  className="pr-12"
                  exportData={{
                    text: title,
                    fontSize: 18,
                    color: "#252525",
                    font: theme.fontHeaders,
                    fontWeight: "normal",
                    // paragraphSpaceAfter: 6,
                  }}
                  onSourceClicked={() => null}
                />
                <ExportableText
                  slideLayout={slideLayout}
                  className="pl-12"
                  exportData={{
                    text: slideNumber.toString(),
                    fontSize: 18,
                    color: "#525252",
                    font: theme.fontHeaders,
                    fontWeight: "normal",
                    // paragraphSpaceAfter: 6,
                    textAlignment: "right",
                  }}
                  onSourceClicked={() => null}
                />
              </div>
            ))}
          </div>
        </div>
      </SlideHeaderAndFooterWrapper>
    </Slide>
  );
}
