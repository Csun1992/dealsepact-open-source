import { DOMOutputSpec, ProsemirrorNode } from "prosemirror-model";
import { MdSpecContext } from "@t/spec";
import { clsWithMdPrefix } from "@/utils/dom";
import Node from "@/spec/node";

export class Source extends Node {
  declare context: MdSpecContext;

  get name() {
    return "source";
  }

  get schema() {
    return {
      content: "inline*",
      attrs: {
        className: { default: null },
        codeStart: { default: null },
        codeEnd: { default: null },
      },
      selectable: false,
      group: "block",
      parseDOM: [{ tag: "sup" }],
      toDOM({ attrs }: ProsemirrorNode): DOMOutputSpec {
        return attrs.className
          ? ["sup", { class: clsWithMdPrefix(attrs.className) }, 0]
          : ["sup", 0];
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
