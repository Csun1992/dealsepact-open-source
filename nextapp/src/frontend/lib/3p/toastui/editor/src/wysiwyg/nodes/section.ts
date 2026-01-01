import { ProsemirrorNode, DOMOutputSpec } from "prosemirror-model";

import NodeSchema from "@/spec/node";
import { sanitizeHTML } from "@/sanitizer/htmlSanitizer";

import { getDefaultCustomAttrs } from "../helper/node";

export const SECTION_HTML_CLASSNAMES =
  "editor-section p-8 my-4 max-w-[46rem] rounded-sm border bg-white shadow-md";

export function extractSectionAttributes(html: string): Record<string, string> {
  // This regex captures the content of the <section ...> up until the first closing '>'
  //  - <section\b      : matches "<section" followed by a word boundary
  //  - ([^>]*)         : captures everything up to the next ">"
  //  - >               : the literal closing bracket for the tag
  const sectionRegex = /<section\b([^>]*)>/i;

  // This regex matches attributes in the form key="value" or key='value'
  //  - \s*([a-zA-Z0-9-_]+)\s* : captures an attribute name (group 1)
  //  - =\s*(['"])            : matches '=' followed by a quote (group 2 captures quote)
  //  - (.*?)                 : lazily captures everything until next matching quote (group 3)
  //  - \2                     : ensures we match the same quote character used in group 2
  const attrRegex = /\s*([a-zA-Z0-9-_]+)\s*=\s*(['"])(.*?)\2/g;

  const attributes: Record<string, string> = {};
  const match = html.match(sectionRegex);

  if (match) {
    const attrString = match[1]!;
    let attrMatch;

    while ((attrMatch = attrRegex.exec(attrString)) !== null) {
      const key = attrMatch[1]!;
      const value = attrMatch[3]!;
      attributes[key] = value;
    }
  }

  return attributes;
}

export function sectionNumericalIdToHtmlId(sectionId: number) {
  return `editor-section-${sectionId}`;
}

function getDOMSectionChildSpec(node: ProsemirrorNode) {
  const { isGenerating, title } = node.attrs;
  if (!isGenerating) {
    return [0];
  }
  return [
    [
      "div",
      { class: "generating-overlay" },
      [
        "div",
        { class: "generating-overlay-content" },
        ["p", { class: "generating-section-title" }, `Creating "${title}"`],
        [
          "div",
          { class: "generating-spinner" },
          ["div", { class: "generating-square-first" }],
          ["div", { class: "generating-square-second" }],
        ],
        ["p", { class: "generating-section-status" }, "Writing section..."],
      ],
    ],
    ["div", { class: "generating-content" }, 0],
  ];
}

export class Section extends NodeSchema {
  get name() {
    return "section";
  }

  get schema() {
    return {
      content: "block+",
      group: "block",
      inline: false,
      isolating: true, // prevent splitting
      attrs: {
        sectionId: { default: null },
        isGenerating: { default: false },
        title: { default: "" },
        rawHTML: { default: null },
        ...getDefaultCustomAttrs(),
      },
      selectable: true,
      parseDOM: [
        {
          tag: "section",
          getAttrs(dom: Node | string) {
            const sanitizedDOM = sanitizeHTML<DocumentFragment>(dom, {
              RETURN_DOM_FRAGMENT: true,
            }).firstChild as HTMLElement;
            const sectionId = sanitizedDOM.getAttribute("data-section-id");
            const isGenerating =
              sanitizedDOM.getAttribute("data-is-generating");
            const title = sanitizedDOM.getAttribute("data-section-title");
            const rawHTML = sanitizedDOM.getAttribute("data-raw-html");

            return {
              sectionId,
              isGenerating,
              title,
              ...(rawHTML && { rawHTML }),
            };
          },
        },
      ],
      toDOM(node: ProsemirrorNode): DOMOutputSpec {
        const { attrs } = node;

        const { sectionId, isGenerating, title } = attrs;
        return [
          "section",
          {
            id: sectionNumericalIdToHtmlId(sectionId),
            "data-section-id": sectionId,
            "data-is-generating": isGenerating,
            class: SECTION_HTML_CLASSNAMES,
          },
          ...getDOMSectionChildSpec(node),
        ];
      },
    };
  }

  commands() {
    return {};
  }
}
