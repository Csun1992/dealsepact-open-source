import type { GenDocSection, Project } from "@prisma/client";
import { type inferRouterInputs } from "@trpc/server";
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePrevious } from "~/app/_clientside/hooks/use-previous";
import { useStillProcessingProjectIds } from "~/app/_clientside/hooks/use-still-processing";
import { type SectionGenerationOutline } from "~/lib/types/default-outline";
import ArrayUtil from "~/lib/utils/array-util";
import MapUtil from "~/lib/utils/map-util";
import { BLock, sleep } from "~/lib/utils/utils";
import { type WriterRouter } from "~/server/api/routers/writer";
import { api } from "~/trpc/react";

type StartSectionGenerationInput = {
  title: string;
  narrative: string;
  projectId: number;
  existingGenDocSection?: GenDocSection;
};

type WriteSectionUsingOutlineInput = {
  sectionType: string;
  outline: SectionGenerationOutline;
  projectId: number;
  section: GenDocSection;
};

interface SectionDataContextType {
  genDocSections: GenDocSection[];
  genDocSectionsRef: React.MutableRefObject<GenDocSection[]>;
  startSectionGeneration: (
    startGenInput: StartSectionGenerationInput,
  ) => Promise<GenDocSection>;
  writeSectionUsingOutline: (
    startGenInput: WriteSectionUsingOutlineInput,
  ) => Promise<GenDocSection | null>;
  saveGenDocSection: (
    section: GenDocSection,
    newMarkdownContent: string,
  ) => Promise<void>;
  changeSectionTitle: (
    section: GenDocSection,
    newTitle: string,
  ) => Promise<void>;
  createGenDocSection: (
    input: inferRouterInputs<WriterRouter>["createGenDocSection"],
  ) => Promise<GenDocSection>;
  updateGenDocSection: (
    input: inferRouterInputs<WriterRouter>["updateGenDocSection"],
  ) => Promise<GenDocSection>;
  deleteGenDocSection: (section: GenDocSection) => Promise<void>;
  updateSortOrder: (
    updatedOrder: {
      section: GenDocSection;
      newSortOrder: number;
    }[],
  ) => Promise<void>;
  isSaved: boolean;
  setIsSaved: (isSaved: boolean) => void;
  project: Project;
  setProject: (project: Project) => void;
}

const SectionDataContext = createContext<SectionDataContextType | undefined>(
  undefined,
);

function getGenDocSectionIDsWithoutContent(
  genDocSections: GenDocSection[],
): number[] {
  return genDocSections
    .filter(
      (s) => s.markdown_content == null || s.markdown_content.length === 0,
    )
    .map((s) => s.id)
    .sort();
}

const genDocPollerLock = BLock();
function useGenDocSectionPollingUpdater(
  genDocSectionsInitialValue: GenDocSection[],
  project: Project,
) {
  const trpcClient = api.useUtils().client;
  const genDocSectionsRef = useRef([...genDocSectionsInitialValue]);
  const [genDocSections, _setGenDocSections] = useState(
    genDocSectionsRef.current,
  );
  const setGenDocSections = (
    set: (oldGenDocSections: GenDocSection[]) => GenDocSection[],
  ) => {
    const newVal = ArrayUtil.sortAscending(
      set(genDocSectionsRef.current),
      (s) => s.sort_order,
    );
    genDocSectionsRef.current = [...newVal];
    _setGenDocSections(genDocSectionsRef.current);
  };

  const genDocSectionsWithoutContentIds = JSON.stringify(
    getGenDocSectionIDsWithoutContent(genDocSections),
  );
  useEffect(() => {
    void genDocPollerLock.withLock(async () => {
      let ids = getGenDocSectionIDsWithoutContent(genDocSectionsRef.current);
      while (ids.length > 0) {
        await sleep(3000);
        const sections = await trpcClient.writer.getSections.query({
          projectId: project.id,
          sectionIds: ids,
        });
        const sectionsWithContent = sections.filter(
          (s) => s.markdown_content != null,
        );
        if (sectionsWithContent.length > 0) {
          const byId = MapUtil.fromArray(sectionsWithContent, (s) => s.id);
          setGenDocSections((oldSections) =>
            oldSections.map((s) => byId.get(s.id) ?? s),
          );
        }
        ids = getGenDocSectionIDsWithoutContent(genDocSectionsRef.current);
      }
    });
  }, [
    genDocSectionsWithoutContentIds,
    project.id,
    trpcClient.writer.getSections,
  ]);

  return {
    genDocSections: ArrayUtil.sortAscending(
      genDocSections,
      (s) => s.sort_order,
    ),
    genDocSectionsRef,
    addGenDocSection: (section: GenDocSection) =>
      setGenDocSections((oldSections) => [...oldSections, section]),
    updateGenDocSection: (section: GenDocSection) =>
      setGenDocSections((oldSections) =>
        oldSections.map((s) => (s.id === section.id ? section : s)),
      ),
    removeGenDocSection: (section: GenDocSection) =>
      setGenDocSections((oldSections) =>
        oldSections.filter((s) => s.id !== section.id),
      ),
  };
}

export const SectionDataProvider = ({
  genDocSectionsInitialValue,
  projectInitialValue,
  children,
  projectIdsStillProcessing,
}: {
  children: ReactNode;
  genDocSectionsInitialValue: GenDocSection[];
  projectInitialValue: Project;
  projectIdsStillProcessing: number[];
}) => {
  const [project, setProject] = useState(projectInitialValue);
  const [sortOrderLock] = useState(BLock());
  const trpcClient = api.useUtils().client;
  const [isSaved, setIsSaved] = useState(true);
  const {
    genDocSections,
    genDocSectionsRef,
    addGenDocSection,
    updateGenDocSection,
    removeGenDocSection,
  } = useGenDocSectionPollingUpdater(genDocSectionsInitialValue, project);
  const stillProcessingProjectIds = useStillProcessingProjectIds(
    [project],
    projectIdsStillProcessing,
  );
  const isStillProcessing = stillProcessingProjectIds.includes(project.id);
  const wasStillProcessing = usePrevious(isStillProcessing);
  useEffect(() => {
    const didProcessingJustFinish =
      !isStillProcessing && wasStillProcessing === true;
    if (!didProcessingJustFinish) {
      return;
    }
    void (async () => {
      const sections = await trpcClient.writer.getSections.query({
        projectId: project.id,
      });
      for (const section of ArrayUtil.sortAscending(
        sections,
        (s) => s.sort_order,
      )) {
        addGenDocSection(section);
      }
    })();
  }, [
    addGenDocSection,
    isStillProcessing,
    project.id,
    trpcClient.writer.getSections,
    wasStillProcessing,
  ]);

  const createGenDocSection = async (
    input: inferRouterInputs<WriterRouter>["createGenDocSection"],
  ) => {
    const newSection =
      await trpcClient.writer.createGenDocSection.mutate(input);
    addGenDocSection(newSection);
    return newSection;
  };

  const updateGenDocSectionUsingAPI = async (
    input: inferRouterInputs<WriterRouter>["updateGenDocSection"],
  ) => {
    const updatedSection =
      await trpcClient.writer.updateGenDocSection.mutate(input);
    updateGenDocSection(updatedSection);
    return updatedSection;
  };

  const saveGenDocSection = async (
    section: GenDocSection,
    newMarkdownContent: string,
  ) => {
    updateGenDocSection({ ...section, markdown_content: newMarkdownContent });
    await trpcClient.writer.updateGenDocSection.mutate({
      projectId: project.id,
      sectionId: section.id,
      updateData: {
        markdown_content: newMarkdownContent,
      },
    });
  };

  const startSectionGeneration = async ({
    title,
    narrative,
    projectId,
    existingGenDocSection,
  }: StartSectionGenerationInput) => {
    const genDocSection = await trpcClient.writer.startSectionGeneration.mutate(
      {
        existingId: existingGenDocSection?.id,
        title,
        narrative,
        projectId,
        sortOrder: existingGenDocSection?.sort_order ?? genDocSections.length,
      },
    );
    if (existingGenDocSection != null) {
      updateGenDocSection(genDocSection);
    } else {
      addGenDocSection(genDocSection);
    }
    return genDocSection;
  };

  const writeSectionUsingOutline = async ({
    sectionType,
    outline,
    projectId,
    section,
  }: WriteSectionUsingOutlineInput) => {
    const updatedSection =
      await trpcClient.writer.writeSectionUsingOutline.mutate({
        projectId,
        existingSectionId: section.id,
        sectionType,
        outline,
      });
    if (updatedSection != null) {
      updateGenDocSection(updatedSection);
    }
    return updatedSection;
  };

  const deleteGenDocSection = async (genDocSection: GenDocSection) => {
    await trpcClient.writer.deleteGenDocSection.mutate({
      projectId: genDocSection.project_id,
      sectionId: genDocSection.id,
    });
    removeGenDocSection(genDocSection);
  };

  const changeSectionTitle = async (
    section: GenDocSection,
    newTitle: string,
  ) => {
    updateGenDocSection({ ...section, title: newTitle });
    await trpcClient.writer.updateGenDocSection.mutate({
      projectId: project.id,
      sectionId: section.id,
      updateData: { title: newTitle },
    });
  };

  const updateSortOrder = async (
    updatedOrder: {
      section: GenDocSection;
      newSortOrder: number;
    }[],
  ) => {
    for (const { section, newSortOrder } of updatedOrder) {
      updateGenDocSection({ ...section, sort_order: newSortOrder });
    }
    await sortOrderLock.withLock(async () => {
      await trpcClient.writer.updateGenDocSectionOrder.mutate({
        projectId: project.id,
        updatedOrder: updatedOrder.map(({ section, newSortOrder }) => ({
          sectionId: section.id,
          newSortOrder,
        })),
      });
    });
  };

  return (
    <SectionDataContext.Provider
      value={{
        genDocSections,
        genDocSectionsRef,
        startSectionGeneration,
        writeSectionUsingOutline,
        saveGenDocSection,
        changeSectionTitle,
        createGenDocSection,
        updateGenDocSection: updateGenDocSectionUsingAPI,
        deleteGenDocSection,
        updateSortOrder,
        isSaved,
        setIsSaved,
        project,
        setProject,
      }}
    >
      {children}
    </SectionDataContext.Provider>
  );
};

export const useSectionData = () => {
  const context = useContext(SectionDataContext);
  if (!context) {
    throw new Error("useSectionData must be used within a SectionDataProvider");
  }
  return context;
};
