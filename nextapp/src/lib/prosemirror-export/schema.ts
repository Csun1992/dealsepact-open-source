import { type ISpacingProperties, HeadingLevel, ShadingType } from "docx";
import {
  DocxSerializer,
  type MarkSerializer,
  type NodeSerializer,
} from "./serializer";
import Logger from "~/app/_clientside/utils/logger";

const headingSpacingConfig: Record<
  (typeof HeadingLevel)[keyof typeof HeadingLevel],
  ISpacingProperties
> = {
  [HeadingLevel.TITLE]: { before: 350, after: 250 }, // 15pt before, 10pt after
  [HeadingLevel.HEADING_1]: { before: 300, after: 200 }, // 15pt before, 10pt after
  [HeadingLevel.HEADING_2]: { before: 250, after: 150 }, // 12.5pt before, 7.5pt after
  [HeadingLevel.HEADING_3]: { before: 200, after: 120 }, // 10pt before, 6pt after
  [HeadingLevel.HEADING_4]: { before: 150, after: 100 }, // 7.5pt before, 5pt after
  [HeadingLevel.HEADING_5]: { before: 120, after: 80 }, // 6pt before, 4pt after
  [HeadingLevel.HEADING_6]: { before: 100, after: 60 }, // 5pt before, 3pt after
};

export const defaultNodes: NodeSerializer = {
  text(state, node) {
    state.text(node.text ?? "");
  },
  paragraph(state, node) {
    if (node.children.every((n) => n.type.name === "source")) {
      // Skip paragraphs with only sources
      return;
    }
    state.renderInline(node);
    state.closeBlock(node);
  },
  heading(state, node) {
    const heading = [
      HeadingLevel.HEADING_1,
      HeadingLevel.HEADING_2,
      HeadingLevel.HEADING_3,
      HeadingLevel.HEADING_4,
      HeadingLevel.HEADING_5,
      HeadingLevel.HEADING_6,
    ][node.attrs.level - 1]!;

    state.addRunOptions({ font: "Aptos Display" });
    state.renderInline(node);
    state.closeBlock(node, { heading, spacing: headingSpacingConfig[heading] });
  },
  blockquote(state, node) {
    state.renderContent(node, { style: "IntenseQuote" });
  },
  code_block(state, node) {
    // TODO: something for code
    state.renderContent(node);
    state.closeBlock(node);
  },
  horizontal_rule(state, node) {
    // Kinda hacky, but this works to insert two paragraphs, the first with a break
    state.closeBlock(node, { thematicBreak: true });
    state.closeBlock(node);
  },
  hard_break(state) {
    state.addRunOptions({ break: 1 });
  },
  ordered_list(state, node) {
    state.renderList(node, "numbered");
  },
  section(state, node) {
    state.section(node);
  },
  bulletList(state, node) {
    // TODO consolidate
    state.renderList(node, "bullets");
  },
  listItem(state, node) {
    // TODO consolidate
    state.renderListItem(node);
  },
  source() {
    // noop - do not export
  },
  chart(state, node) {
    const { chartPlaceholder } = node.attrs;
    const buffer = state.options.getImageBuffer(chartPlaceholder as string);
    if (buffer == null) {
      Logger.error("prosemirror-export-img-missing-buffer", {
        logData: {
          chartPlaceholder,
        },
      });
      return null;
    }
    state.image(buffer);
    state.closeBlock(node);
  },
  // // Presentational
  image(state, node) {
    const { src } = node.attrs;
    const buffer = state.options.getImageBuffer(src as string);
    if (buffer == null) {
      Logger.error("prosemirror-export-img-missing-buffer", {
        logData: {
          src,
        },
      });
      return null;
    }
    state.image(buffer);
    state.closeBlock(node);
  },
  table(state, node) {
    state.table(node);
  },
};

export const defaultMarks: MarkSerializer = {
  em() {
    return { italics: true };
  },
  strong() {
    return { bold: true };
  },
  italic() {
    return { italics: true };
  },
  bold() {
    return { bold: true };
  },
  link() {
    // Note, this is handled specifically in the serializer
    // Word treats links more like a Node rather than a mark
    return {};
  },
  code() {
    return {
      font: {
        name: "Monospace",
      },
      color: "000000",
      shading: {
        type: ShadingType.SOLID,
        color: "D2D3D2",
        fill: "D2D3D2",
      },
    };
  },
  abbr() {
    // TODO: abbreviation
    return {};
  },
  subscript() {
    return { subScript: true };
  },
  superscript() {
    return { superScript: true };
  },
  strikethrough() {
    // doubleStrike!
    return { strike: true };
  },
  underline() {
    return {
      underline: {},
    };
  },
  smallcaps() {
    return { smallCaps: true };
  },
  allcaps() {
    return { allCaps: true };
  },
};

export const defaultDocxSerializer = new DocxSerializer(
  defaultNodes,
  defaultMarks,
);
