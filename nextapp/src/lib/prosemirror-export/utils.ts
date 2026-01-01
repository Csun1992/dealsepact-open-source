import {
  type INumberingOptions,
  type ISectionOptions,
  Packer,
  Document,
  SectionType,
} from "docx";
import { type Node as ProsemirrorNode } from "prosemirror-model";
import { type IFootnotes } from "./types";

export function createShortId() {
  return Math.random().toString(36).substr(2, 9);
}

export function createDocFromState(state: {
  numbering: INumberingOptions["config"];
  children: ISectionOptions["children"];
  footnotes?: IFootnotes;
}) {
  const doc = new Document({
    footnotes: state.footnotes,
    numbering: {
      config: state.numbering,
    },
    styles: {
      paragraphStyles: [
        {
          id: "Heading",
          name: "Heading",
          run: { font: "Aptos Display" },
          paragraph: {
            spacing: { line: 276 }, // 1.15 line spacing (1.15 × 240 = 276 twips)
          },
        },
        {
          id: "Normal",
          name: "Normal",
          run: { font: "Aptos" },
          paragraph: {
            spacing: { line: 276 }, // 1.15 line spacing
          },
        },
      ],
    },
    sections: [
      {
        properties: {
          type: SectionType.CONTINUOUS,
        },
        children: state.children,
      },
    ],
  });
  return doc;
}

export async function writeDocx(
  doc: Document,
  write: ((buffer: Buffer) => void) | ((buffer: Buffer) => Promise<void>),
) {
  const buffer = await Packer.toBuffer(doc);
  return write(buffer);
}

export function getLatexFromNode(node: ProsemirrorNode): string {
  let math = "";
  node.forEach((child) => {
    if (child.isText) math += child.text;
    // TODO: improve this as we may have other things in the future
  });
  return math;
}
