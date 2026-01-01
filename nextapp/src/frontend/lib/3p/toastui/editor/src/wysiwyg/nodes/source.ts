import { ProsemirrorNode, DOMOutputSpec } from "prosemirror-model";

import NodeSchema from "@/spec/node";
import { sanitizeHTML } from "@/sanitizer/htmlSanitizer";

import { getCustomAttrs, getDefaultCustomAttrs } from "../helper/node";

export class Source extends NodeSchema {
  get name() {
    return "source";
  }

  get schema() {
    return {
      inline: true,
      attrs: {
        sourceId: { default: null },
        rawHTML: { default: null },
        ...getDefaultCustomAttrs(),
      },
      group: "inline",
      selectable: false,
      parseDOM: [
        {
          tag: "sup",
          getAttrs(dom: Node | string) {
            const sanitizedDOM = sanitizeHTML<DocumentFragment>(dom, {
              RETURN_DOM_FRAGMENT: true,
            }).firstChild as HTMLElement;
            const sourceId = sanitizedDOM.getAttribute("data-source-id");
            const rawHTML = sanitizedDOM.getAttribute("data-raw-html");

            return {
              sourceId,
              ...(rawHTML && { rawHTML }),
            };
          },
        },
      ],
      toDOM(node: ProsemirrorNode): DOMOutputSpec {
        const { attrs } = node;

        const { sourceId } = attrs;
        return [
          attrs.rawHTML ?? "sup",
          {
            ...(sourceId && {
              "data-source-id": sourceId,
            }),
            ...getCustomAttrs(attrs),
          },
          // Content to show within the <sup> tag
          `[${sourceId}]`,
        ];
      },
    };
  }

  commands() {
    return {};
  }
}
