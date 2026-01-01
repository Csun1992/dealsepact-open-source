"use client";

import type { Project, GenDocSection, Image } from "@prisma/client";
import ToastUIEditorView from "./ToastUIEditorView";
import { useEditorMode } from "./editor-utils";
import PptxEditorView from "./pptx/pptx-editor-view";
import { typeGenDocSectionFields } from "~/lib/types/gen-doc-section";

interface EditorProps {
  project: Project;
  genDocSections: GenDocSection[];
  images: Image[];
  onSourceClicked: (source: { fileId: number; pageNum?: number }) => void;
  onSectionScrolledIntoView: (sectionId: number) => void;
}

export default function EditorView(props: EditorProps) {
  const editorMode = useEditorMode();

  if (editorMode === "toast") {
    return <ToastUIEditorView {...props} />;
  } else if (editorMode === "docx") {
    return <p>DOCX EDITOR GOES HERE</p>;
  } else {
    return (
      <PptxEditorView
        {...{
          ...props,
          genDocSections: props.genDocSections.map(typeGenDocSectionFields),
        }}
      />
    );
  }
}
