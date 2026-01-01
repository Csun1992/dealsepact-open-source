"use client";

import { APP_HEADER_HEIGHT } from "~/app/_clientside/components/app-header";
import React, { useState } from "react";
import Button from "../_clientside/components/design-system/button";
import Spinner from "../_clientside/components/design-system/spinner";
import { useStillProcessingProjectIds } from "../_clientside/hooks/use-still-processing";
import type { File, GenDocSection, Image, Project } from "@prisma/client";
import Modal from "../_clientside/components/design-system/modal";
import { cn } from "../_clientside/utils/style-util";
import Clickable from "../_clientside/components/design-system/clickable";
import { TextInputSection } from "../_clientside/components/design-system/text-input";
import GripVerticalIcon from "../_clientside/components/icons/grip-vertical-icon";
import CloudCheckIcon from "../_clientside/components/icons/cloud-check-icon";
import SaveIcon from "../_clientside/components/icons/save-icon";
import {
  SectionDataProvider,
  useSectionData,
} from "./providers/section-data-provider";
import {
  isZip,
  MIME_TYPES,
  isWord,
  isNonRootWebpage,
  isImage,
} from "~/lib/utils/mime-types";
import Logger from "../_clientside/utils/logger";
import PdfFilePreview from "./preview/pdf-preview";
import WebpageCarousel, {
  type SourceSelection,
} from "./preview/webpage-preview";
import ExcelFilePreview from "./preview/excel-preview";
import EllipsisHorizontal from "../_clientside/components/icons/ellipsis-horizontal-icon";
import AntiClockwiseIcon from "../_clientside/components/icons/anti-clockwise-icon";
import TrashIcon from "../_clientside/components/icons/trash-icon";
import XlsxIcon from "../_clientside/components/icons/xlsx-icon";
import PDFIcon from "../_clientside/components/icons/pdf-icon";
import BlankPageIcon from "../_clientside/components/icons/blank-page-icon";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import WebsiteIcon from "../_clientside/components/icons/webpage-icon";
import { scrollToSectionId } from "~/frontend/components/toast-ui-editor/editor-dom-manipulation";
import { EditorProvider } from "./providers/editor-provider";
import GenerateSectionModal, {
  useIsOutlineWriterEnabled,
} from "./components/generate-section-modal";
import EditorView from "./editor/EditorView";
import { ProjectMetadataProvider } from "../_clientside/providers/project-metadata/provider";
import { UserSettingProvider } from "../_clientside/providers/user-setting/provider";

function NoSectionsView({
  isStillProcessing: _isStillProcessing,
  onGenerateCimClicked,
}: {
  isStillProcessing: boolean;
  onGenerateCimClicked: () => void;
}) {
  const isOutlineWriterEnabled = useIsOutlineWriterEnabled();
  const isStillProcessing = isOutlineWriterEnabled ? true : _isStillProcessing;
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center">
      <h2 className="pb-4 text-3xl">
        {isStillProcessing
          ? "Our AI is processing your files now"
          : "Our AI has processed the files"}
      </h2>
      <div className="pb-12 text-lg">
        {isStillProcessing
          ? "We'll let you know when you can generate the CIM"
          : "You can now generate the CIM"}
      </div>
      {isStillProcessing ? (
        <Spinner className="mb-4 h-32 w-32 fill-primary" />
      ) : (
        <div className="border-box mb-4 h-32 w-32 rounded-full border-[16px] border-primary" />
      )}
      <div className="text-md pb-4">
        {isStillProcessing
          ? "Processing your files"
          : "Completed processing your files"}
      </div>
      {!isStillProcessing && (
        <Button onClick={onGenerateCimClicked} variant="default">
          Generate CIM
        </Button>
      )}
    </div>
  );
}

function LeftPanelSelectorButton({
  onClick,
  isSelected,
  text,
}: {
  onClick: () => void;
  isSelected: boolean;
  text: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-20 rounded-md border p-2 text-sm",
        isSelected && "bg-[#EEEEEE]",
      )}
    >
      {text}
    </button>
  );
}

function EllipsisPopupMenuRow({
  icon,
  text,
  onClick,
}: {
  icon: React.ReactNode;
  text: string;
  onClick: () => void;
}) {
  return (
    <Clickable
      onClick={(ev) => {
        ev.stopPropagation();
        onClick();
      }}
    >
      <div className="flex flex-row items-center gap-3 px-4 py-2 hover:bg-[#e6e6e6]">
        <div>{icon}</div>
        <div className="text-md text-[#414A52]">{text}</div>
      </div>
    </Clickable>
  );
}

function DeleteSectionModal({
  genDocSection,
  onClose,
}: {
  genDocSection: GenDocSection;
  onClose: () => void;
}) {
  const { deleteGenDocSection } = useSectionData();
  const [isDeleting, setIsDeleting] = useState(false);
  return (
    <Modal title="Are you sure?" onClose={onClose}>
      <p>
        Deleting the <i>&ldquo;{genDocSection.title}&rdquo;</i> section cannot
        be undone.
      </p>
      <div className="flex justify-center pt-8">
        <Button
          variant="danger"
          size="lg"
          loading={isDeleting}
          onClick={async () => {
            setIsDeleting(true);
            await deleteGenDocSection(genDocSection);
            setIsDeleting(false);
            onClose();
          }}
        >
          Delete
        </Button>
      </div>
    </Modal>
  );
}

function RenameSectionModal({
  genDocSection,
  onClose,
}: {
  genDocSection: GenDocSection;
  onClose: () => void;
}) {
  const { changeSectionTitle } = useSectionData();
  const [isRenaming, setIsRenaming] = useState(false);
  const [title, setTitle] = useState(genDocSection.title);

  const isButtonDisabled = title.length === 0;
  return (
    <Modal title="Change section title" onClose={onClose}>
      <TextInputSection
        label="Title"
        type="text"
        placeholder="Enter the title for this section"
        value={title}
        onChange={(ev) => setTitle(ev.currentTarget.value)}
      ></TextInputSection>
      <div className="flex justify-center pt-8">
        <Button
          variant={isButtonDisabled ? "disabled" : "default"}
          size="unset"
          loading={isRenaming}
          onClick={async () => {
            setIsRenaming(true);
            await changeSectionTitle(genDocSection, title);
            setIsRenaming(false);
            onClose();
          }}
        >
          Update title
        </Button>
      </div>
    </Modal>
  );
}

function EllipsesPopup({
  genDocSection,
  isOpen,
  onOpen,
  onClose,
  setShownEllipsesModal,
}: {
  genDocSection: GenDocSection;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  setShownEllipsesModal: (data: EllipsesModalData) => void;
}) {
  const isOutlineWriterEnabled = useIsOutlineWriterEnabled();
  return (
    <div>
      <Clickable
        onClick={(event) => {
          event.stopPropagation();
          if (isOpen) {
            onClose();
          } else {
            onOpen();
          }
        }}
      >
        <div className={cn("rounded-full p-2", isOpen && "bg-[#00000018]")}>
          <EllipsisHorizontal className="h-6 w-6 fill-[#6D6B6B]" />
        </div>
      </Clickable>
      <div className="relative">
        {isOpen && (
          <div className="absolute right-0 top-1 z-10 w-48 rounded-md border bg-white py-2">
            <EllipsisPopupMenuRow
              onClick={() => {
                Logger.event("ellipsis-popup-click-regenerate-section", {
                  logData: {
                    sectionId: genDocSection.id,
                    projectId: genDocSection.project_id,
                  },
                });
                setShownEllipsesModal({
                  type: "regenerate",
                  section: genDocSection,
                });
              }}
              icon={<AntiClockwiseIcon className="h-5 w-5" />}
              text="Regenerate"
            />
            {/* <EllipsisPopupMenuRow
              onClick={() =>
                setShownEllipsesModal({
                  type: "rename",
                  section: genDocSection,
                })
              }
              icon={<EditIcon className="h-5 w-5" />}
              text="Rename"
            /> */}
            {!isOutlineWriterEnabled && (
              <EllipsisPopupMenuRow
                onClick={() => {
                  Logger.event("ellipsis-popup-click-delete-section", {
                    logData: {
                      sectionId: genDocSection.id,
                      projectId: genDocSection.project_id,
                    },
                  });
                  setShownEllipsesModal({
                    type: "delete",
                    section: genDocSection,
                  });
                }}
                icon={<TrashIcon className="h-5 w-5" />}
                text="Delete"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function SectionView({
  genDocSection,
  isSelected,
  isEllipsisMenuOpen,
  onSectionClicked,
  onEllipsisMenuOpen,
  onEllipsisMenuClose,
  setShownEllipsesModal,
}: {
  genDocSection: GenDocSection;
  isSelected: boolean;
  isEllipsisMenuOpen: boolean;
  onSectionClicked: (section: GenDocSection) => void;
  onEllipsisMenuOpen: () => void;
  onEllipsisMenuClose: () => void;
  setShownEllipsesModal: (data: EllipsesModalData) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: genDocSection.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "items-between flex flex-row items-center justify-between pr-2",
        isSelected && "bg-[#F3F2F2]",
      )}
      style={style}
      {...attributes}
      {...listeners}
    >
      <Clickable
        className="flex-1"
        onClick={() => {
          Logger.event("section-left-pane-clicked", {
            logData: {
              sectionId: genDocSection.id,
              projectId: genDocSection.project_id,
            },
          });
          onSectionClicked(genDocSection);
        }}
      >
        <div className="flex-w flex flex-row items-center gap-1 py-4 pl-2">
          <GripVerticalIcon className="h-6 w-6 fill-[#6D6B6B]" />
          <div>{genDocSection.title}</div>
        </div>
      </Clickable>
      <EllipsesPopup
        genDocSection={genDocSection}
        isOpen={isEllipsisMenuOpen}
        onOpen={onEllipsisMenuOpen}
        onClose={onEllipsisMenuClose}
        setShownEllipsesModal={setShownEllipsesModal}
      />
    </div>
  );
}

function SectionsView({
  genDocSections,
  selectedId,
  onAddSectionClicked,
  onSectionClicked,
  setShownEllipsesModal,
  ellipsesPopupSectionId,
  setEllipsesPopupOpenSectionId,
}: {
  genDocSections: GenDocSection[];
  selectedId: number | null;
  onAddSectionClicked: () => void;
  onSectionClicked: (section: GenDocSection) => void;
  setShownEllipsesModal: (data: EllipsesModalData) => void;
  ellipsesPopupSectionId: number | null;
  setEllipsesPopupOpenSectionId: (s: number | null) => void;
}) {
  const isOutlineWriterEnabled = useIsOutlineWriterEnabled();
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // Minimum distance to start dragging
        // Alternatively, use delay:
        // delay: 250, // milliseconds before drag starts
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const { updateSortOrder } = useSectionData();
  return (
    <div className="relative flex flex-1 overflow-y-hidden">
      <div
        className="scrollbar-thin relative flex-1 overflow-y-auto"
        onClick={() => setEllipsesPopupOpenSectionId(null)}
      >
        <div className="h-full">
          <DndContext
            id="edit-page-section-view-side-panel-dnd-context"
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragPending={(event) => {
              if (event.offset == null) {
                return;
              }
              scrollToSectionId(event.id as number, "smooth");
            }}
            onDragEnd={async (end) => {
              if (end.active.id === end.over?.id) {
                return;
              }
              const oldIndex = genDocSections.findIndex(
                (s) => s.id === end.active.id,
              );
              const newIndex = genDocSections.findIndex(
                (s) => s.id === end.over?.id,
              );
              const movedSections = arrayMove(
                genDocSections,
                oldIndex,
                newIndex,
              );
              const newOrder = movedSections.map((section, idx) => ({
                section,
                newSortOrder: idx,
              }));
              await updateSortOrder(newOrder);
            }}
          >
            <SortableContext
              items={genDocSections.map((s) => s.id)}
              strategy={verticalListSortingStrategy}
            >
              {genDocSections.map((genDocSection) => (
                <SectionView
                  key={genDocSection.id}
                  genDocSection={genDocSection}
                  isSelected={selectedId === genDocSection.id}
                  isEllipsisMenuOpen={
                    genDocSection.id === ellipsesPopupSectionId
                  }
                  onSectionClicked={onSectionClicked}
                  onEllipsisMenuOpen={() =>
                    setEllipsesPopupOpenSectionId(genDocSection.id)
                  }
                  onEllipsisMenuClose={() =>
                    setEllipsesPopupOpenSectionId(null)
                  }
                  setShownEllipsesModal={setShownEllipsesModal}
                />
              ))}
            </SortableContext>
          </DndContext>
          <div className="h-[5.75rem]" />
        </div>
      </div>
      {!isOutlineWriterEnabled && (
        <div className="pointer-events-none absolute bottom-0 flex w-full justify-center pb-4">
          <Button onClick={onAddSectionClicked} variant="default">
            Add Section
          </Button>
        </div>
      )}
    </div>
  );
}

function SourceImage({ file }: { file: File }) {
  if (file.mime_type === MIME_TYPES.APPLICATION.OOXML_EXCEL) {
    return <XlsxIcon className="h-16 w-16" />;
  } else if (file.mime_type === MIME_TYPES.APPLICATION.PDF) {
    return <PDFIcon className="h-16 w-16" />;
  } else if (file.mime_type === "ROOT_WEBPAGE") {
    return <WebsiteIcon className="h-16 w-16" />;
  }
  return <BlankPageIcon className="h-16 w-16" />;
}

function SourceView({
  file,
  onSourceClicked,
}: {
  file: File;
  index: number;
  onSourceClicked: (file: File) => void;
}) {
  let nameShown: string;
  if (file.mime_type === "ROOT_WEBPAGE") {
    nameShown = "Business Website";
  } else {
    nameShown = file.name;
  }
  return (
    <Clickable onClick={() => onSourceClicked(file)} className="group">
      <div className="px-2">
        <div className="line-clamp-3 py-4 text-sm transition group-hover:text-clickablehover">{`${nameShown}`}</div>
        <div className="flex w-full justify-center">
          <div className="flex h-36 w-36 items-center justify-center border shadow-sm transition group-hover:shadow-md">
            <SourceImage file={file} />
          </div>
        </div>
      </div>
    </Clickable>
  );
}

function SourcesView({
  files,
  onSourceClicked,
}: {
  files: File[];
  onSourceClicked: (file: File) => void;
}) {
  return (
    <div className="scrollbar-thin flex-1 overflow-y-scroll">
      {files
        .filter(
          (f) =>
            !isZip(f.mime_type) &&
            !isWord(f.mime_type) &&
            !isNonRootWebpage(f.mime_type) &&
            !isImage(f.mime_type),
        )
        .map((file, idx) => (
          <div key={file.id}>
            <SourceView
              file={file}
              index={idx}
              onSourceClicked={onSourceClicked}
            />
            <div className="h-10" />
          </div>
        ))}
      <div className="h-12" />
    </div>
  );
}

function SourceModalUnsupportedFilePreview({}: {
  selectedSource: SourceSelection;
}) {
  return (
    <div className="h-full overflow-y-auto bg-[#EDEDED]">
      <div className="h-full w-full p-12">
        <div className="flex h-full w-full items-center justify-center">
          <p>Preview is not supported for this file.</p>
        </div>
      </div>
    </div>
  );
}

function SourceModalFilePreview({
  selectedSource,
  webpageFiles,
  rotateWebpageFile,
}: {
  selectedSource: SourceSelection;
  webpageFiles: File[];
  rotateWebpageFile: (data: SourceSelection) => void;
}) {
  const mimeType = selectedSource.file.mime_type;
  if (mimeType === MIME_TYPES.APPLICATION.OOXML_EXCEL) {
    return (
      <ExcelFilePreview
        file={selectedSource.file}
        initialLoadSheetIdx={selectedSource.pageNum ?? 0}
      />
    );
  }
  if (mimeType === MIME_TYPES.APPLICATION.PDF) {
    return (
      <PdfFilePreview
        file={selectedSource.file}
        initialLoadPageNumber={selectedSource.pageNum ?? 1}
      />
    );
  }
  if (mimeType === "ROOT_WEBPAGE" || mimeType === "WEBPAGE") {
    return (
      <WebpageCarousel
        rotateWebpageFile={rotateWebpageFile}
        webpageFiles={webpageFiles}
        file={selectedSource.file}
      />
    );
  }
  return <SourceModalUnsupportedFilePreview selectedSource={selectedSource} />;
}

function SourceModalContent({
  selectedSource,
  webpageFiles,
  rotateWebpageFile,
}: {
  selectedSource: SourceSelection;
  webpageFiles: File[];
  rotateWebpageFile: (data: SourceSelection) => void;
}) {
  return (
    <SourceModalFilePreview
      selectedSource={selectedSource}
      webpageFiles={webpageFiles}
      rotateWebpageFile={rotateWebpageFile}
    />
  );
}

type EditorClientsideProps = {
  project: Project;
  genDocSections: GenDocSection[];
  files: File[];
  images: Image[];
  projectIdsStillProcessing: number[];
};
export default function EditorClientsidePage(props: EditorClientsideProps) {
  return (
    <UserSettingProvider>
      <ProjectMetadataProvider project={props.project}>
        <SectionDataProvider
          genDocSectionsInitialValue={props.genDocSections}
          projectInitialValue={props.project}
          projectIdsStillProcessing={props.projectIdsStillProcessing}
        >
          <EditorProvider>
            <EditorClientsidePageInner {...props} />
          </EditorProvider>
        </SectionDataProvider>
      </ProjectMetadataProvider>
    </UserSettingProvider>
  );
}

type EllipsesModalData = {
  type: "regenerate" | "rename" | "delete";
  section: GenDocSection;
};

function EditorClientsidePageInner({
  project,
  genDocSections: genDocSectionsInitialValue,
  files,
  images,
  projectIdsStillProcessing: projectIdsStillProcessingInitialValue,
}: EditorClientsideProps) {
  const webpageFiles = files
    .filter((item) => item.mime_type === "ROOT_WEBPAGE")
    .concat(files.filter((item) => item.mime_type === "WEBPAGE"));

  const { genDocSections, isSaved } = useSectionData();
  const [selectedSectionId, setSelectedSectionId] = useState<number | null>(
    genDocSectionsInitialValue[0]?.id ?? null,
  );
  const stillProcessingProjectIds = useStillProcessingProjectIds(
    [project],
    projectIdsStillProcessingInitialValue,
  );
  const [isNewSectionModalOpen, setIsNewSectionModalOpen] = useState(false);
  const [selectedSource, setSelectedSource] = useState<SourceSelection | null>(
    null,
  );

  const [selectedPanel, setSelectedPanel] = useState<"sources" | "section">(
    genDocSections.length !== 0 ? "section" : "sources",
  );
  const [shownEllipsesModal, setShownEllipsesModal] =
    useState<EllipsesModalData | null>(null);
  const [ellipsesPopupOpenSectionId, setEllipsesPopupOpenSectionId] = useState<
    number | null
  >(null);
  const isStillProcessing = stillProcessingProjectIds.includes(project.id);
  const selectedSection = genDocSections.find(
    (s) => s.id === selectedSectionId,
  );
  return (
    <div className="flex w-full flex-row">
      <div
        className="flex w-24 w-80 flex-col border-r bg-white"
        style={{ height: `calc(100vh - ${APP_HEADER_HEIGHT}px)` }}
      >
        <div className="w-full border-b px-2 py-1.5 text-xl font-semibold">
          <div className="truncate">{project.name}</div>
          <div className="flex flex-row items-center gap-1">
            {isSaved ? (
              <>
                <CloudCheckIcon className="h-5 w-5 fill-[#000000]" />
                <p className="text-sm font-light text-[#000000]">Saved</p>
              </>
            ) : (
              <>
                <SaveIcon className="h-4 w-4 fill-[#000000]" />
                <p className="text-sm font-light text-[#000000]">Saving...</p>
              </>
            )}
          </div>
        </div>
        <div className="flex w-full flex-row items-center gap-2 border-b px-2 py-4 text-xl font-semibold">
          <LeftPanelSelectorButton
            onClick={() => {
              Logger.event("left-pane-selector-clicked-section", {
                logData: {
                  projectId: project.id,
                },
              });
              setSelectedPanel("section");
            }}
            isSelected={selectedPanel === "section"}
            text={"Sections"}
          />
          <LeftPanelSelectorButton
            onClick={() => {
              Logger.event("left-pane-selector-clicked-sources", {
                logData: {
                  projectId: project.id,
                },
              });
              setSelectedPanel("sources");
            }}
            isSelected={selectedPanel === "sources"}
            text={"Sources"}
          />
        </div>
        {selectedPanel === "section" && (
          <SectionsView
            genDocSections={genDocSections}
            selectedId={selectedSectionId}
            onAddSectionClicked={() => setIsNewSectionModalOpen(true)}
            onSectionClicked={(section) => {
              scrollToSectionId(section.id, "smooth");
            }}
            setShownEllipsesModal={setShownEllipsesModal}
            setEllipsesPopupOpenSectionId={setEllipsesPopupOpenSectionId}
            ellipsesPopupSectionId={ellipsesPopupOpenSectionId}
          />
        )}
        {selectedPanel === "sources" && (
          <SourcesView
            files={files}
            onSourceClicked={(file) => {
              Logger.event("sources-panel-source-clicked", {
                projectId: project.id,
                source: { fileId: file.id },
              });
              setSelectedSource({ file });
            }}
          />
        )}
      </div>
      {(isStillProcessing || genDocSections.length === 0) && (
        <NoSectionsView
          isStillProcessing={isStillProcessing}
          onGenerateCimClicked={() => setIsNewSectionModalOpen(true)}
        />
      )}
      {!isStillProcessing && genDocSections.length > 0 && (
        <EditorView
          project={project}
          genDocSections={genDocSections}
          images={images}
          onSectionScrolledIntoView={(sectionId) => {
            setSelectedSectionId(sectionId);
          }}
          onSourceClicked={(source) => {
            Logger.event("editor-inline-source-clicked", {
              sectionId: selectedSection?.id,
              source,
            });
            const { fileId, pageNum } = source;
            const file = files.find((f) => f.id === fileId);
            if (file) {
              setSelectedSource({ file, pageNum });
            } else {
              Logger.error("unable-to-find-file-on-editor-source-click", {
                error: null,
                logData: { fileId, pageNum },
              });
            }
          }}
        />
      )}
      {isNewSectionModalOpen && (
        <GenerateSectionModal
          project={project}
          genDocSections={genDocSections}
          onGenDocSectionCreated={(newSection) => {
            setSelectedSectionId(newSection.id);
            setIsNewSectionModalOpen(false);
            setEllipsesPopupOpenSectionId(null);
          }}
          onClose={() => setIsNewSectionModalOpen(false)}
        />
      )}
      {selectedSource?.file != null && (
        <Modal
          size="max"
          title={selectedSource.file.name}
          onClose={() => {
            setSelectedSource(null);
          }}
        >
          <SourceModalContent
            selectedSource={selectedSource}
            webpageFiles={webpageFiles}
            rotateWebpageFile={setSelectedSource}
          />
        </Modal>
      )}
      {shownEllipsesModal?.type === "regenerate" && (
        <GenerateSectionModal
          project={project}
          genDocSections={genDocSections}
          existingGenDocSection={shownEllipsesModal.section}
          onGenDocSectionCreated={(newSection) => {
            setSelectedSectionId(newSection.id);
            setShownEllipsesModal(null);
            setEllipsesPopupOpenSectionId(null);
          }}
          onClose={() => {
            setShownEllipsesModal(null);
            setEllipsesPopupOpenSectionId(null);
          }}
        />
      )}
      {shownEllipsesModal?.type === "rename" && (
        <RenameSectionModal
          genDocSection={shownEllipsesModal.section}
          onClose={() => {
            setShownEllipsesModal(null);
            setEllipsesPopupOpenSectionId(null);
          }}
        />
      )}
      {shownEllipsesModal?.type === "delete" && (
        <DeleteSectionModal
          genDocSection={shownEllipsesModal.section}
          onClose={() => {
            setShownEllipsesModal(null);
            setEllipsesPopupOpenSectionId(null);
          }}
        />
      )}
    </div>
  );
}
