"use client";

import React, { useCallback, useEffect, useRef } from "react";
import Editor from "~/frontend/lib/3p/toastui/editor/src/index";

import "~/styles/toastui-overrides.css";
import { sleep } from "~/lib/utils/utils";
import Logger from "~/app/_clientside/utils/logger";
import { type GenDocSection } from "@prisma/client";
import usePropChangeObserver from "~/app/_clientside/hooks/use-prop-change-observer";
import { useSectionData } from "~/app/edit/providers/section-data-provider";
import EditorDataStore from "./editor-data-store";
import {
  SECTION_HTML_CLASSNAMES,
  sectionNumericalIdToHtmlId,
} from "~/frontend/lib/3p/toastui/editor/src/wysiwyg/nodes/section";
import MapUtil from "~/lib/utils/map-util";
import { prepareHtmlForExport } from "./editor-export";
import deepEqual from "fast-deep-equal";
import {
  getScrollableParent,
  preserveMostVisibleChildPosition,
} from "~/app/_clientside/utils/dom-manipulation";
import { scrollToSectionId } from "./editor-dom-manipulation";
import { useEditor } from "~/app/edit/providers/editor-provider";
import { GenDocSectionSourceFieldSchema } from "~/lib/types/gen-doc-section";

interface ToastUIEditorProps {
  genDocSections: GenDocSection[];
  onSourceClicked: (source: { fileId: number; pageNum?: number }) => void;
  onSectionScrolledIntoView: (sectionId: number) => void;
}

/**
 *
 * @param input String with `sup` tags containing sources <sup>[1][3][11]</sup>
 * @returns Separates each [source] into its own `sup` tag -> <sup>[1]</sup><sup>[3]</sup><sup>[11]</sup>
 */
function normalizeSupContent(input: string): string {
  const normalized = input.replace(
    /<sup>((?:\\?\[[0-9]+\\?\])+)<\/sup>/g,
    (_, group: string) => {
      return group
        .replaceAll("\\", "")
        .slice(1, -1) // Remove the outermost brackets
        .split("][") // Split on `][`
        .map((ref) => `<sup>[${ref}]</sup>`) // Wrap each reference in <sup> tags
        .join(""); // Join them into a single string
    },
  );
  return normalized;
}

function addSectionIdToChartTags(
  input: string,
  section: GenDocSection,
): string {
  const regex = /<chart(?!\s+sectionId=)[^>]*>/g;
  return input.replace(regex, (match) => {
    return match.replace(">", ` sectionId="${section.id}" >`);
  });
}

function useDebounced<T>(
  handleSave: (data: T) => Promise<void>,
  onAllSavesSettled: () => void,
  debounceDelay = 3000,
): [
  saveDocument: (data: T) => void,
  saveDocumentImmediately: (data: T) => void,
] {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const queueRef = useRef<T[]>([]);

  const processQueue = useCallback(async () => {
    while (queueRef.current.length > 0) {
      const data = queueRef.current.shift()!;

      try {
        await handleSave(data);
      } catch (error) {
        Logger.error(
          "editor-debounce-save-failure",
          { error, logData: {} },
          `Failed to save document`,
        );
      }
    }
    onAllSavesSettled();
  }, [handleSave, onAllSavesSettled]);

  const saveDocumentImmediately = useCallback(
    (data: T) => {
      queueRef.current.push(data);
      void processQueue();
    },
    [processQueue],
  );

  const saveDocument = useCallback(
    (data: T) => {
      console.log("save doc");
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        saveDocumentImmediately(data);
      }, debounceDelay);
    },
    [debounceDelay, saveDocumentImmediately],
  );

  // Clean up any pending timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return [saveDocument, saveDocumentImmediately];
}

function convertSectionsToMarkdown(
  sections: {
    genDocSection: GenDocSection;
    markdownContentOverride?: string | null;
  }[],
) {
  return sections
    .map(({ genDocSection, markdownContentOverride }) => {
      const normalizedSupMarkdown = normalizeSupContent(
        markdownContentOverride ?? genDocSection.markdown_content ?? "",
      );
      const normalizedMarkdown = addSectionIdToChartTags(
        normalizedSupMarkdown,
        genDocSection,
      );
      const isGenerating = genDocSection.markdown_content == null;
      return `<section id="${genDocSection.id}" generating="${isGenerating}" title="${genDocSection.title}">
${normalizedMarkdown}
</section>`;
    })
    .join("\n");
}

export const SectionListener = ({
  sections,
  onNeedsMarkdownRerender,
}: {
  sections: GenDocSection[];
  onNeedsMarkdownRerender: (rerenderData: {
    sectionsWhereGenerationStartedOrFinished: GenDocSection[];
    sectionWhereGenerationStarted: GenDocSection | undefined;
  }) => void;
}) => {
  const previousSections = useRef<Map<number, GenDocSection>>(
    MapUtil.fromArray(sections, (gds) => gds.id),
  );

  useEffect(() => {
    const sectionOrderOrCountChange = !deepEqual(
      sections.map((s) => s.id),
      Array.from(previousSections.current.values()).map((s) => s.id),
    );
    const sectionsWhereGenerationStartedOrFinished: GenDocSection[] =
      sections.filter((section) => {
        const previousSection = previousSections.current.get(section.id);
        return (
          previousSection == null ||
          (previousSection.markdown_content == null) !==
            (section.markdown_content == null)
        );
      });
    const sectionWhereGenerationStarted =
      sectionsWhereGenerationStartedOrFinished.find(
        (s) => s.markdown_content == null,
      );
    if (
      sectionsWhereGenerationStartedOrFinished.length > 0 ||
      sectionOrderOrCountChange
    ) {
      onNeedsMarkdownRerender({
        sectionsWhereGenerationStartedOrFinished,
        sectionWhereGenerationStarted,
      });
    }

    previousSections.current = MapUtil.fromArray(sections, (gds) => gds.id);
  }, [sections, onNeedsMarkdownRerender]);

  return null;
};

function useEditorSectionScrollObserver(
  editorRef: React.RefObject<HTMLDivElement>,
  sections: GenDocSection[],
  onSectionScrolledIntoView: (sectionId: number) => void,
) {
  const sectionsRef = useRef(sections);
  sectionsRef.current = [...sections];
  const observedNodes = useRef<Set<HTMLElement>>(new Set());

  useEffect(() => {
    const scrollParent = getScrollableParent(editorRef.current);
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries.find((entry) => entry.isIntersecting);
        if (visibleEntry) {
          const visibleSection = sectionsRef.current.find(
            (section) =>
              sectionNumericalIdToHtmlId(section.id) === visibleEntry.target.id,
          );
          if (visibleSection) {
            onSectionScrolledIntoView(visibleSection.id);
          }
        }
      },
      {
        root: scrollParent,
        rootMargin: `${-(scrollParent?.clientHeight ?? 0) / 2}px 0px ${-(scrollParent?.clientHeight ?? 0) / 2}px 0px`,
        threshold: 0.0,
      },
    );

    const mutationObserverCallback = () => {
      sectionsRef.current.forEach((section) => {
        const element = document.getElementById(
          sectionNumericalIdToHtmlId(section.id),
        );
        if (element && !observedNodes.current.has(element)) {
          observedNodes.current.add(element);
          intersectionObserver.observe(element);
        }
      });

      for (const element of observedNodes.current) {
        if (element && !document.body.contains(element)) {
          intersectionObserver.unobserve(element);
          observedNodes.current.delete(element);
        }
      }
    };
    const mutationObserver = new MutationObserver(mutationObserverCallback);

    void (async () => {
      while (editorRef.current == null) {
        await sleep(50);
      }
      mutationObserver.observe(editorRef.current, {
        childList: true,
        subtree: true,
      });
      mutationObserverCallback();
    })();

    return () => {
      mutationObserver.disconnect();
      intersectionObserver.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export const EDITOR_MOUNT_REF_ID = "toast-mount-ref-id";

export default function ToastUIEditor({
  genDocSections,
  onSourceClicked,
  onSectionScrolledIntoView,
}: ToastUIEditorProps) {
  const { setEditor } = useEditor();
  const { saveGenDocSection, setIsSaved, genDocSectionsRef } = useSectionData();
  const [saveDocumentDebounced] = useDebounced<{
    getSectionsMarkdown: () => {
      sectionId: number;
      markdown: string;
    }[];
  }>(
    async ({ getSectionsMarkdown }) => {
      const sectionsMarkdown = getSectionsMarkdown();
      for (const { sectionId, markdown } of sectionsMarkdown) {
        const genDocSection = genDocSectionsRef.current.find(
          (gds) => gds.id === sectionId,
        );
        if (genDocSection == null) {
          Logger.error("saving-failed-to-find-gen-doc-section-from-id", {
            logData: {
              sectionId,
              genDocSectionIds: genDocSectionsRef.current.map((gds) => gds.id),
            },
          });
          continue;
        }
        const hasContentChanged = genDocSection.markdown_content !== markdown;
        if (hasContentChanged) {
          console.log("saving", genDocSection.id, genDocSection.title, {
            genDocSection,
            markdown,
          });
          await saveGenDocSection(genDocSection, markdown);
        }
      }
    },
    () => setIsSaved(true),
  );
  const editorRef = useRef<HTMLDivElement>(null);
  const editorInstance = useRef<Editor | null>(null);
  useEditorSectionScrollObserver(
    editorRef,
    genDocSections,
    onSectionScrolledIntoView,
  );

  usePropChangeObserver(genDocSections, () => {
    EditorDataStore.getInstance().setGenDocSections(genDocSections);
  });

  useEffect(() => {
    if (editorRef.current == null) {
      return;
    }
    const allSectionsMarkdown = convertSectionsToMarkdown(
      genDocSections.map((genDocSection) => ({ genDocSection })),
    );
    EditorDataStore.getInstance().setGenDocSections(genDocSections);
    editorInstance.current = new Editor({
      el: editorRef.current,
      initialEditType: "markdown",
      previewStyle: "vertical",
      hideModeSwitch: true,
      initialValue: allSectionsMarkdown,
      toolbarItems: [
        ["heading", "bold", "italic"], // Section 1
        ["ul", "ol", "indent", "outdent"], // Lists
        ["hr", "quote"], // Section 2
        // Disable image for now until we have proper image storage and upload
        [/*"image", */ "link", "table"],
      ],
      events: {
        change: (editorType: string) => {
          const editor = editorInstance.current;
          if (
            editorType !== "wysiwyg" ||
            editor == null ||
            genDocSections.length === 0
          ) {
            return;
          }

          setIsSaved(false);
          saveDocumentDebounced({
            getSectionsMarkdown: () => editor.getSectionsMarkdown(),
          });
        },
      },
      usageStatistics: false,
    });
    editorInstance.current.changeMode("wysiwyg", true);

    setEditor(editorInstance.current);

    void (async () => {
      while (true) {
        const toolbarEl = document.querySelector(".toastui-editor-toolbar");
        const toolbarMountPointEl = document.querySelector(
          "#cim-editor-toolbar-mount-center-point",
        );
        if (toolbarEl == null || toolbarMountPointEl == null) {
          await sleep(50);
          continue;
        }
        if (!(toolbarEl instanceof HTMLElement)) {
          const error = new Error("Failed to render CIM editor toolbar");
          Logger.error("cim-editor-toolbar-load-failure", {
            error,
            logData: {},
          });
          throw error;
        }
        const toolbarClientRect = toolbarEl.getBoundingClientRect();
        const toolbarMountPointClientRect =
          toolbarMountPointEl.getBoundingClientRect();

        toolbarEl.style.top = `${
          (toolbarMountPointClientRect.top +
            toolbarMountPointClientRect.bottom) /
            2 -
          toolbarClientRect.height / 2
        }px`;
        toolbarEl.style.left = `${toolbarMountPointClientRect.left}px`;
        toolbarEl.style.display = "block";
        break;
      }
    })();

    return () => {
      console.log("UNMOUNT", editorInstance.current);
      if (editorInstance.current) {
        editorInstance.current.destroy();
        editorInstance.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    function handleCopy(e: ClipboardEvent) {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) {
        return;
      }

      const range = selection.getRangeAt(0);

      const container = prepareHtmlForExport(range);

      // Prevent the default copy, so we can set the clipboard manually
      e.preventDefault();

      // Provide both plain text and rich HTML
      e.clipboardData?.setData("text/plain", container.textContent ?? "");
      e.clipboardData?.setData("text/html", container.innerHTML);
    }

    document.addEventListener("copy", handleCopy);
    return () => document.removeEventListener("copy", handleCopy);
  }, []);

  useEffect(() => {
    // Retrieve the editor element by its ID
    const editor = document
      .getElementById("toast-mount-ref-id")
      ?.querySelector(".toastui-editor-ww-container");
    if (!editor || !(editor instanceof HTMLElement)) {
      console.error(
        "Editor with class 'toastui-editor-ww-container' not found.",
      );
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      // Determine the platform to check for CMD (macOS) or Ctrl (Windows/Linux)
      const isMac = navigator.platform.toUpperCase().includes("MAC");

      // Check if the key combination is CMD+A or Ctrl+A
      const isSelectAll = isMac
        ? e.metaKey && e.key.toLowerCase() === "a"
        : e.ctrlKey && e.key.toLowerCase() === "a";

      if (isSelectAll) {
        e.preventDefault(); // Prevent the default "Select All" behavior

        // Create a range encompassing all content within the editor
        const range = document.createRange();
        range.selectNodeContents(editor);

        // Get the current selection and replace it with the new range
        const selection = window.getSelection();
        if (selection) {
          selection.removeAllRanges();
          selection.addRange(range);
        }
      }
    };

    editor.addEventListener("keydown", handleKeyDown);

    return () => {
      editor.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <>
      <SectionListener
        sections={genDocSections}
        onNeedsMarkdownRerender={({
          sectionsWhereGenerationStartedOrFinished,
          sectionWhereGenerationStarted,
        }) => {
          if (editorInstance.current == null) {
            return;
          }
          const sectionsMarkdown = editorInstance.current.getSectionsMarkdown();
          const conversionPayload = genDocSections.map((genDocSection) => {
            const editorContentsMarkdown = sectionsMarkdown.find(
              ({ sectionId }) => sectionId === genDocSection.id,
            )?.markdown;
            const changedSection =
              sectionsWhereGenerationStartedOrFinished.find(
                (gds) => gds.id === genDocSection.id,
              );
            return {
              genDocSection: changedSection ?? genDocSection,
              markdownContentOverride:
                changedSection != null ? null : editorContentsMarkdown,
            };
          });
          const newMarkdown = convertSectionsToMarkdown(conversionPayload);
          EditorDataStore.getInstance().setGenDocSections(genDocSections);

          if (sectionWhereGenerationStarted) {
            editorInstance.current.setMarkdown(newMarkdown);
            scrollToSectionId(sectionWhereGenerationStarted.id, "smooth");
            return;
          }

          const scrollParent = getScrollableParent(editorRef.current);
          const sections = scrollParent?.querySelectorAll(".editor-section");
          if (scrollParent == null || sections == null) {
            editorInstance.current.setMarkdown(newMarkdown);
          } else {
            const editor = editorInstance.current;
            preserveMostVisibleChildPosition(scrollParent, [...sections], () =>
              editor.setMarkdown(newMarkdown),
            );
          }
        }}
      />
      <div
        ref={editorRef}
        id={EDITOR_MOUNT_REF_ID}
        className="toast-mount-ref"
        onClick={(ev) => {
          const target = ev.target as HTMLElement;
          if (target.tagName !== "SUP") {
            return;
          }
          function findEditorSection(
            element: HTMLElement | null,
          ): HTMLElement | null {
            const stopAtId = "toast-mount-ref-id";

            while (element && element.id !== stopAtId) {
              if (
                element.tagName === "SECTION" &&
                element.classList.contains("editor-section")
              ) {
                return element;
              }
              element = element.parentElement;
            }
            return null; // Return null if no matching section is found
          }
          const sectionEl = findEditorSection(target);
          if (sectionEl == null) {
            Logger.error("editor-source-click-failed-to-find-section-el", {
              error: null,
              logData: {
                sectionIds: genDocSections.map((gds) => gds.id),
                source: target.innerText,
              },
            });
            return;
          }

          const genDocSection = genDocSections.find(
            (gds) =>
              gds.id.toString() === sectionEl.getAttribute("data-section-id"),
          );
          if (genDocSection == null) {
            Logger.error("editor-source-click-failed-to-find-gen-doc-section", {
              error: null,
              logData: {
                sectionIds: genDocSections.map((gds) => gds.id),
                source: target.innerText,
              },
            });
            return;
          }
          const match = /\[([0-9]+)\]/.exec(target.innerText);
          const sourceNumText = match?.at(1);
          if (sourceNumText == null) {
            Logger.error("editor-source-clicked-no-num-found", {
              error: null,
              logData: {
                sectionId: genDocSection.id,
                source: target.innerText,
              },
            });
            return;
          }

          const sourceNum = Number.parseInt(sourceNumText);
          const sources = GenDocSectionSourceFieldSchema.parse(
            genDocSection.sources,
          );
          const source = sources.find((s) => s.sourceID === sourceNum);
          if (source == null) {
            Logger.error("editor-source-clicked-no-source-found", {
              error: null,
              logData: {
                sectionId: genDocSection.id,
                source: target.innerText,
                sourceNum,
                sources,
              },
            });
            return;
          }
          const { fileId, pageNum } = source;
          console.log("onSourceClicked", { source, sources });
          onSourceClicked({ fileId, pageNum });
        }}
      />
      {/* Tailwind Hack. section nodes use SECTION_HTML_CLASSNAMES. Putting it here ensures tailwind compiler will pick up all the classes used in SECTION_HTML_CLASSNAMES. */}
      <div style={{ display: "none" }}>
        <div className={SECTION_HTML_CLASSNAMES} />
      </div>
    </>
  );
}
