import { useSlideTheme } from "../../pptx-editor-utils";
import { ExportableParallelogram } from "./parallelogram";
import ExportableText from "./exportable-text";
import { type SlideLayout } from "~/lib/types/synced/export.types";

export function SectionHeader({
  text,
  slideLayout,
}: {
  text: string;
  slideLayout: SlideLayout;
}) {
  const theme = useSlideTheme();

  return (
    <div className="mb-2">
      <ExportableText
        slideLayout={slideLayout}
        exportData={{
          text,
          fontSize: 27,
          color: theme.colorPrimary,
          font: theme.fontHeaders,
          fontWeight: "bold",
        }}
        onSourceClicked={() => null}
      />
      <ExportableParallelogram
        slideLayout={slideLayout}
        className="h-[0.325rem] w-48"
        color={theme.colorPrimary}
        skew={4}
        left={true}
        right={true}
      />
    </div>
  );
}

export function SubSectionHeader({
  text,
  slideNumber,
}: {
  text: string;
  slideNumber: number;
}) {
  const theme = useSlideTheme();

  return (
    <div className="pb-2">
      <ExportableText
        slideLayout={{ slideType: "content", slideNumber }}
        exportData={{
          text,
          fontSize: 15,
          color: theme.colorPrimary,
          font: theme.fontHeaders,
          fontWeight: "bold",
        }}
        onSourceClicked={() => null}
      />
    </div>
  );
}
