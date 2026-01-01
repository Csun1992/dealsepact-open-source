import { DOMOutputSpec, ProsemirrorNode, Schema } from "prosemirror-model";
import { MdSpecContext } from "@t/spec";
import { clsWithMdPrefix } from "@/utils/dom";
import Node from "@/spec/node";

export class Section extends Node {
  declare context: MdSpecContext;

  get name() {
    return "section";
  }

  get schema() {
    return {
      content: "block+",
      group: "block",
      isolating: true, // prevent splitting
      attrs: {
        className: { default: null },
        sectionId: { default: null },
      },
      parseDOM: [{ tag: "section" }],
      toDOM({ attrs }: ProsemirrorNode): DOMOutputSpec {
        return attrs.className
          ? ["section", { class: clsWithMdPrefix(attrs.className) }, 0]
          : ["section", 0];
      },
    };
  }

  commands() {
    return {};
  }

  keymaps() {
    return {};
  }
}
