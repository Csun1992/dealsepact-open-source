import { DOMOutputSpec, ProsemirrorNode, Schema } from "prosemirror-model";
import { MdSpecContext } from "@t/spec";
import { clsWithMdPrefix } from "@/utils/dom";
import Node from "@/spec/node";

export class Chart extends Node {
  declare context: MdSpecContext;

  get name() {
    return "chart";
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
      parseDOM: [{ tag: "figure" }],
      toDOM({ attrs }: ProsemirrorNode): DOMOutputSpec {
        return attrs.className
          ? ["figure", { class: clsWithMdPrefix(attrs.className) }, 0]
          : ["figure", 0];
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
