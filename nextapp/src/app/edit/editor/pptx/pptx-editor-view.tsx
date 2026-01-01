import type { Image, Project } from "@prisma/client";
import { useMemo, useState } from "react";
import Button from "~/app/_clientside/components/design-system/button";
import Logger from "~/app/_clientside/utils/logger";
import DownloadIcon from "~/app/_clientside/components/icons/download-icon";
import Modal from "~/app/_clientside/components/design-system/modal";
import axios from "axios";
import PptxEditor from "./pptx-editor";
import { type GenDocSectionTypedFields } from "~/lib/types/gen-doc-section";
import { ExportProvider, useExport } from "./export-provider";
import { type ExportPptxFrontendSchema } from "~/lib/types/synced/export.types";
import { type z } from "zod";
import { EDITOR_PANE_SCROLLVIEW_ID } from "~/frontend/components/toast-ui-editor/editor-dom-manipulation";
import { generateMonochromaticPalette } from "~/lib/utils/color";
import { useUserSetting } from "~/app/_clientside/providers/user-setting/provider";
import { UserSettingKey } from "~/lib/types/user-setting/types";

async function exportPowerpoint(
  project: Project,
  exportData: z.infer<typeof ExportPptxFrontendSchema>,
) {
  const response = await axios.post("/api/editor/export", exportData, {
    responseType: "arraybuffer",
  });
  const buffer = response.data;

  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${project.name} - export.pptx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function ExportButton({ project }: { project: Project }) {
  const { getExportContent } = useExport();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  return (
    <>
      <Button
        size="sm"
        variant="default"
        onClick={() => {
          Logger.event("pptx-export-button-click", {
            logData: {
              projectId: project.id,
            },
          });
          setIsModalOpen(true);
        }}
      >
        <div className="flex flex-row items-center gap-2">
          <p>Export</p>
          <DownloadIcon className="fill-white" />
        </div>
      </Button>
      {isModalOpen && (
        <Modal title="Review CIM" onClose={() => setIsModalOpen(false)}>
          <div className="flex flex-col justify-center">
            <p className="pb-8">
              This CIM has been generated using AI and may contain errors.
              Please review it carefully for accuracy before proceeding.
            </p>
            <div className="flex w-full flex-row justify-center">
              <Button
                variant={isExporting ? "disabled" : "default"}
                loading={isExporting}
                onClick={async () => {
                  setIsExporting(true);
                  try {
                    const exportContent = getExportContent();
                    await exportPowerpoint(project, exportContent);
                  } finally {
                    setIsExporting(false);
                  }
                }}
              >
                Export Powerpoint
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

type Props = {
  project: Project;
  genDocSections: GenDocSectionTypedFields[];
  images: Image[];
  onSourceClicked: (source: { fileId: number; pageNum?: number }) => void;
  onSectionScrolledIntoView: (sectionId: number) => void;
};

export default function PptxEditorView(props: Props) {
  const colorSchemeUserSetting = useUserSetting(UserSettingKey.COLOR_SCHEME);
  const preferredThemeNameUserSetting = useUserSetting(
    UserSettingKey.PREFERRED_THEME_NAME,
  );
  const preferredFontUserSetting = useUserSetting(
    UserSettingKey.PREFERRED_THEME_FONT,
  );
  const preferredFontHeaderUserSetting = useUserSetting(
    UserSettingKey.PREFERRED_THEME_HEADER_FONT,
  );
  const preferredThemeLayoutUserSetting = useUserSetting(
    UserSettingKey.PREFERRED_THEME_LAYOUT,
  );
  const colorScheme = colorSchemeUserSetting.value ?? {
    primary: "#113F61",
    secondary: "#195B8C",
  };

  const plotColors = useMemo(
    () =>
      generateMonochromaticPalette(
        { primary: colorScheme.primary, secondary: colorScheme.secondary },
        8,
      ),
    [colorScheme.primary, colorScheme.secondary],
  );

  return (
    !colorSchemeUserSetting.isLoading &&
    !preferredThemeNameUserSetting.isLoading &&
    !preferredFontUserSetting.isLoading &&
    !preferredFontHeaderUserSetting.isLoading &&
    !preferredThemeLayoutUserSetting.isLoading && (
      <ExportProvider
        theme={{
          name: preferredThemeNameUserSetting.value ?? "gradient",
          layout: preferredThemeLayoutUserSetting.value ?? "4x3",
          colorPrimary: colorScheme.primary,
          colorSecondary: colorScheme.secondary,
          colorText: "#000000",
          colorBackground: "#ffffff",
          fontHeaders: preferredFontHeaderUserSetting.value ?? "Garamond",
          fontText: preferredFontUserSetting.value ?? "Aptos",
          chartColors: plotColors,
        }}
      >
        <PptxEditorViewInner {...props} />
      </ExportProvider>
    )
  );
}

function PptxEditorViewInner({
  project,
  genDocSections,
  images,
  onSectionScrolledIntoView,
  onSourceClicked,
}: Props) {
  return (
    <div className="relative flex flex-1 flex-col">
      <div
        className="z-1 absolute right-[1rem] top-[0.5rem] pr-2"
        style={{ zIndex: 25 }}
      >
        <ExportButton project={project} />
      </div>
      <div className="relative max-w-full flex-1 overflow-hidden">
        <div
          className="absolute inset-0 overflow-y-scroll"
          id={EDITOR_PANE_SCROLLVIEW_ID}
        >
          <div className="w-full px-6 py-12">
            <PptxEditor
              project={project}
              genDocSections={genDocSections}
              images={images}
              onSourceClicked={onSourceClicked}
              onSectionScrolledIntoView={onSectionScrolledIntoView}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
