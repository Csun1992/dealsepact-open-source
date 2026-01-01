import { type Project, type GenDocSection } from "@prisma/client";
import { useState } from "react";
import { DropdownMenuSection } from "~/app/_clientside/components/design-system/dropdown";
import Modal from "~/app/_clientside/components/design-system/modal";
import { TextareaSection } from "~/app/_clientside/components/design-system/text-area";
// import { SectionType, SectionTypeToText } from "~/lib/types/agent";
import { invariant } from "~/lib/utils/utils";
import { useSectionData } from "../providers/section-data-provider";
import Button from "~/app/_clientside/components/design-system/button";
import { getDefaultOutline, OUTLINE_KEY } from "~/lib/types/default-outline";
import ContentFormatSelectorDropdown from "./content-format-selector-dropdown";
import { UserSettingKey } from "~/lib/types/user-setting/types";
import { useUserSetting } from "~/app/_clientside/providers/user-setting/provider";
import { type ProcessedSubsectionTemplateConfig } from "~/lib/types/default-outline";

export function useIsOutlineWriterEnabled(): boolean {
  return true;
}

function GenerateSectionUsingNarrativeModal({
  project,
  onGenDocSectionCreated,
  onClose,
  existingGenDocSection: _existingGenDocSection,
}: GenerateSectionModalProps) {
  const { startSectionGeneration, genDocSections } = useSectionData();
  const existingGenDocSection =
    genDocSections.find((s) => s.id === _existingGenDocSection?.id) ??
    _existingGenDocSection;
  const [isLoading, setIsLoading] = useState(false);
  const [selectedSection, setSelectedSection] = useState<string | undefined>(
    existingGenDocSection?.title,
  );
  const [narrative, setNarrative] = useState(
    existingGenDocSection?.narrative ?? "",
  );
  // useUserSetting(UserSettingKey.REDACTION_PREFERRED)

  const isButtonDisabled = selectedSection === null || isLoading;
  return (
    <Modal
      size="lg"
      title={
        genDocSections.length === 0 ? "Add your first section" : "Add a section"
      }
      onClose={onClose}
    >
      <DropdownMenuSection
        label="Section"
        options={[
          "Business Overview",
          "Products and Services",
          "Operations",
          "Sales and Marketing",
          "Financial Overview",
          "Market Overview",
          "Executive Summary",
        ].map((sectionType) => ({
          value: sectionType,
          text: sectionType,
        }))}
        disabled={existingGenDocSection != null}
        placeholder={"Select a section"}
        value={selectedSection}
        onChange={setSelectedSection}
      />
      <div className="h-4" />
      <TextareaSection
        label="Narrative"
        autoResize
        className="max-h-[600px] min-h-64"
        placeholder="Write 2 to 5 sentences describing the narrative you want to portray in this section"
        value={narrative}
        onChange={(ev) => setNarrative(ev.currentTarget.value)}
      ></TextareaSection>
      <div className="h-8" />
      <div className="flex w-full flex-col items-center">
        <Button
          size="lg"
          onClick={async () => {
            invariant(
              selectedSection != null,
              "Button is disabled when selectedSection is null",
            );
            setIsLoading(true);
            const genDocSection = await startSectionGeneration({
              existingGenDocSection,
              title: selectedSection,
              narrative,
              projectId: project.id,
            });
            setIsLoading(false);
            onGenDocSectionCreated(genDocSection);
          }}
          variant={isButtonDisabled ? "disabled" : "default"}
          loading={isLoading}
        >
          {existingGenDocSection != null ? "Regenerate" : "Create"}
        </Button>
      </div>
    </Modal>
  );
}

function GenerateSectionUsingOutlineModal({
  existingGenDocSection,
  defaultOutline,
  genDocSections,
  project,
  onClose,
}: GenerateSectionUsingOutlineModalProps) {
  const { createGenDocSection, updateGenDocSection, writeSectionUsingOutline } =
    useSectionData();
  const [isLoading, setIsLoading] = useState(false);
  const sectionType = existingGenDocSection.title;
  const [outline, setOutline] = useState(defaultOutline[sectionType] ?? []);
  return (
    <Modal
      size="xl"
      title={`Update ${existingGenDocSection.title}`}
      onClose={onClose}
    >
      <div className="flex flex-col justify-between">
        <p className="pb-6 text-xl">Choose format for each piece of content</p>
        {outline.map((subsection, subsectionIdx) => (
          <div key={subsection.title ?? subsectionIdx} className="pb-6">
            <p className="pb-2 text-lg">{subsection.title}</p>
            {subsection.content.map((content, contentIdx) => (
              <div key={content.instruction} className="pb-1">
                <ContentFormatSelectorDropdown
                  content={content}
                  value={content.format}
                  onChange={(newFormat) => {
                    setOutline((prevOutline) => {
                      const outlineClone = structuredClone(prevOutline);
                      outlineClone[subsectionIdx]!.content[contentIdx]!.format =
                        newFormat;
                      return outlineClone;
                    });
                  }}
                />
              </div>
            ))}
          </div>
        ))}
        <div className="flex justify-center">
          <Button
            size="lg"
            loading={isLoading}
            onClick={async () => {
              setIsLoading(true);
              let section: GenDocSection;
              if (existingGenDocSection == null) {
                section = await createGenDocSection({
                  projectId: project.id,
                  sectionType,
                  sortOrder:
                    Math.max(...genDocSections.map((s) => s.sort_order), -1) +
                    1,
                });
              } else {
                section = await updateGenDocSection({
                  projectId: project.id,
                  sectionId: existingGenDocSection.id,
                  updateData: {
                    markdown_content: null,
                  },
                });
              }
              setIsLoading(false);
              onClose();

              await writeSectionUsingOutline({
                sectionType,
                outline,
                projectId: project.id,
                section,
              });
            }}
          >
            {existingGenDocSection != null ? "Recreate" : "Create"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

type GenerateSectionModalProps = {
  project: Project;
  genDocSections: GenDocSection[];
  existingGenDocSection?: GenDocSection;
  onGenDocSectionCreated: (newSection: GenDocSection) => void;
  onClose: () => void;
};

interface GenerateSectionUsingOutlineModalProps
  extends GenerateSectionModalProps {
  existingGenDocSection: GenDocSection;
  defaultOutline: Record<string, ProcessedSubsectionTemplateConfig>;
}

export default function GenerateSectionModal(props: GenerateSectionModalProps) {
  const redaction = useUserSetting(UserSettingKey.REDACTION);
  const outlineKey = useUserSetting(UserSettingKey.OUTLINE_NAME);
  const defaultOutline = getDefaultOutline(
    redaction.value ?? false,
    outlineKey.value ?? OUTLINE_KEY.DEFAULT,
  );

  const hasOutline = useIsOutlineWriterEnabled();
  const { existingGenDocSection } = props;
  if (hasOutline && existingGenDocSection != null) {
    return (
      <GenerateSectionUsingOutlineModal
        {...{ ...props, existingGenDocSection, defaultOutline }}
      />
    );
  }
  return <GenerateSectionUsingNarrativeModal {...props} />;
}
