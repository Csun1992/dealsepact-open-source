import type { GenDocSection, Project } from "@prisma/client";
import { cn } from "~/app/_clientside/utils/style-util";
import { EDITOR_MOUNT_REF_ID } from "~/frontend/components/toast-ui-editor/ToastUIEditor";
import { useEditor } from "../providers/editor-provider";
import { useState } from "react";
import Button from "~/app/_clientside/components/design-system/button";
import Logger from "~/app/_clientside/utils/logger";
import DownloadIcon from "~/app/_clientside/components/icons/download-icon";
import Modal from "~/app/_clientside/components/design-system/modal";
import { exportProsemirrorNode } from "~/frontend/components/toast-ui-editor/editor-export";
import { EDITOR_PANE_SCROLLVIEW_ID } from "~/frontend/components/toast-ui-editor/editor-dom-manipulation";
import dynamic from "next/dynamic";

const ToastUIEditor = dynamic(
  () => import("~/frontend/components/toast-ui-editor/ToastUIEditor"),
  {
    ssr: false,
  },
);

const TOOLBAR_HEIGHT = 61;

function ExportButton({ project }: { project: Project }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { editor } = useEditor();
  if (editor == null) {
    return null;
  }
  return (
    <>
      <Button
        size="sm"
        variant="outline"
        onClick={() => {
          Logger.event("export-button-click", {
            logData: {
              projectId: project.id,
            },
          });
          setIsModalOpen(true);
        }}
      >
        <div className="flex flex-row items-center gap-2">
          <p>Export</p>
          <DownloadIcon />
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
                onClick={async () => {
                  Logger.event("export-button-confirm-export-to-word-click", {
                    logData: {
                      projectId: project.id,
                    },
                  });
                  const editorRoot = document.querySelector(
                    `#${EDITOR_MOUNT_REF_ID} .toastui-editor.ww-mode`,
                  );
                  if (
                    editorRoot == null ||
                    !(editorRoot instanceof HTMLElement)
                  ) {
                    Logger.error(
                      "export-button-confirm-export-to-word-failed-to-find-editor",
                      {
                        logData: {
                          projectId: project.id,
                        },
                      },
                    );
                    return;
                  }
                  try {
                    await exportProsemirrorNode(
                      editor.getRootNode(),
                      `${project.name} - export.docx`,
                      editorRoot,
                    );
                    setIsModalOpen(false);
                  } catch (error) {
                    Logger.error("failed-to-export-to-docx", {
                      error,
                      logData: { projectId: project.id },
                    });
                    return;
                  }
                }}
              >
                Export to Word
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

export default function ToastUIEditorView({
  project,
  genDocSections,
  onSectionScrolledIntoView,
  onSourceClicked,
}: {
  project: Project;
  genDocSections: GenDocSection[];
  onSourceClicked: (source: { fileId: number; pageNum?: number }) => void;
  onSectionScrolledIntoView: (sectionId: number) => void;
}) {
  return (
    <div className="relative flex flex-1 flex-col">
      <div
        className={cn(
          "z-1 flex w-full flex-row items-center justify-between border-b bg-white",
          genDocSections.length === 0 && "hidden",
        )}
        style={{ height: TOOLBAR_HEIGHT }}
      >
        <div id="cim-editor-toolbar-mount-center-point" className="ml-6 h-1" />
        <div className="pr-2">
          <ExportButton project={project} />
        </div>
      </div>
      <div className="relative max-w-full flex-1 overflow-hidden">
        <div
          id={EDITOR_PANE_SCROLLVIEW_ID}
          className="absolute inset-0 overflow-y-scroll"
        >
          <div className="relative w-full max-w-[56rem] px-6 py-4">
            <ToastUIEditor
              key="editor"
              genDocSections={genDocSections}
              onSourceClicked={onSourceClicked}
              onSectionScrolledIntoView={onSectionScrolledIntoView}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
