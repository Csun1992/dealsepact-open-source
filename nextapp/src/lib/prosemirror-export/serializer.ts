import { type Node, type Mark } from "prosemirror-model";
import {
  type IParagraphOptions,
  type IRunOptions,
  type ParagraphChild,
  FootnoteReferenceRun,
  TextRun,
  ImageRun,
  Paragraph,
  Table,
  WidthType,
  TableRow,
  TableCell,
  TableLayoutType,
  ExternalHyperlink,
  AlignmentType,
  PageBreak,
} from "docx";

import { createNumbering, type NumberingStyles } from "./numbering";
import sizeOf from "buffer-image-size";
import { createDocFromState, createShortId } from "./utils";
import { type IFootnotes, type INumbering } from "./types";
import Logger from "~/app/_clientside/utils/logger";
import { notNull } from "../utils/array-util";

// This is duplicated from @curvenote/schema
export type AlignOptions = "left" | "center" | "right";

export type NodeSerializer = Record<
  string,
  (state: DocxSerializerState, node: Node, parent: Node, index: number) => void
>;

export type MarkSerializer = Record<
  string,
  (state: DocxSerializerState, node: Node, mark: Mark) => IRunOptions
>;

export type Options = {
  getImageBuffer: (src: string) => Buffer | undefined;
};

export type IMathOpts = {
  inline?: boolean;
  id?: string | null;
  numbered?: boolean;
};

const MAX_IMAGE_WIDTH = 600;

export class DocxSerializerState {
  nodes: NodeSerializer;

  options: Options;

  marks: MarkSerializer;

  children: (Paragraph | Table)[];

  numbering: INumbering[];

  footnotes: IFootnotes = {};

  nextRunOpts?: IRunOptions;

  current: ParagraphChild[] = [];

  currentLink?: { link: string; children: IRunOptions[] };

  // Optionally add options
  nextParentParagraphOpts?: IParagraphOptions;

  currentNumbering?: { reference: string; level: number };

  constructor(nodes: NodeSerializer, marks: MarkSerializer, options: Options) {
    this.nodes = nodes;
    this.marks = marks;
    this.options = options ?? {};
    this.children = [];
    this.numbering = [];
  }

  renderContent(parent: Node, opts?: IParagraphOptions) {
    parent.forEach((node, _, i) => {
      if (opts) this.addParagraphOptions(opts);
      this.render(node, parent, i);
    });
  }

  render(node: Node, parent: Node, index: number) {
    if (typeof parent === "number") throw new Error("!");
    if (!this.nodes[node.type.name]) {
      Logger.error("docx-export-no-render-handler-for-node", {
        logData: {
          nodeTypeName: node.type.name,
        },
      });
      return;
    }
    this.nodes[node.type.name]!(this, node, parent, index);
  }

  renderMarks(node: Node, marks: Mark[]): IRunOptions {
    return marks
      .map((mark) => {
        const f = this.marks[mark.type.name];
        if (f == null) {
          Logger.error("prosemirror-export-serializer-missing-mark", {
            logData: {
              markName: mark.type.name,
            },
          });
          return null;
        }
        return f(this, node, mark);
      })
      .filter(notNull)
      .reduce((a, b) => ({ ...a, ...b }), {});
  }

  renderInline(parent: Node) {
    // Pop the stack over to this object when we encounter a link, and closeLink restores it
    let currentLink: { link: string; stack: ParagraphChild[] } | undefined;
    const closeLink = () => {
      if (!currentLink) return;
      const hyperlink = new ExternalHyperlink({
        link: currentLink.link,
        // child: this.current[0],
        children: this.current,
      });
      this.current = [...currentLink.stack, hyperlink];
      currentLink = undefined;
    };
    const openLink = (href: string) => {
      const sameLink = href === currentLink?.link;
      this.addRunOptions({ style: "Hyperlink" });
      if (currentLink && sameLink) return;
      if (currentLink && !sameLink) {
        // Close previous, and open a new one
        closeLink();
      }
      currentLink = {
        link: href,
        stack: this.current,
      };
      this.current = [];
    };
    const progress = (node: Node, offset: number, index: number) => {
      const links = node.marks.filter((m) => m.type.name === "link");
      const hasLink = links.length > 0;
      if (hasLink) {
        openLink(links[0]!.attrs.linkUrl as string);
      } else if (!hasLink && currentLink) {
        closeLink();
      }
      if (node.isText) {
        this.text(node.text, this.renderMarks(node, [...node.marks]));
      } else {
        this.render(node, parent, index);
      }
    };
    parent.forEach(progress);
    // Must call close at the end of everything, just in case
    closeLink();
  }

  renderList(node: Node, style: NumberingStyles) {
    if (!this.currentNumbering) {
      const nextId = createShortId();
      this.numbering.push(createNumbering(nextId, style));
      this.currentNumbering = { reference: nextId, level: 0 };
    } else {
      const { reference, level } = this.currentNumbering;
      this.currentNumbering = { reference, level: level + 1 };
    }
    this.renderContent(node);
    if (this.currentNumbering.level === 0) {
      delete this.currentNumbering;
    } else {
      const { reference, level } = this.currentNumbering;
      this.currentNumbering = { reference, level: level - 1 };
    }
  }

  section(node: Node) {
    this.renderContent(node);
    this.current.push(new PageBreak());
  }

  // This is a pass through to the paragraphs, etc. underneath they will close the block
  renderListItem(node: Node) {
    if (!this.currentNumbering)
      throw new Error("Trying to create a list item without a list?");
    this.addParagraphOptions({ numbering: this.currentNumbering });
    this.renderContent(node);
  }

  addParagraphOptions(opts: IParagraphOptions) {
    this.nextParentParagraphOpts = { ...this.nextParentParagraphOpts, ...opts };
  }

  addRunOptions(opts: IRunOptions) {
    this.nextRunOpts = { ...this.nextRunOpts, ...opts };
  }

  text(text: string | null | undefined, opts?: IRunOptions) {
    if (!text) return;
    this.current.push(new TextRun({ text, ...this.nextRunOpts, ...opts }));
    delete this.nextRunOpts;
  }

  // not sure what this actually is, seems to be close for 8.5x11
  maxImageWidth = MAX_IMAGE_WIDTH;

  image(buffer: Buffer) {
    const widthPercent = 95;
    const dimensions = sizeOf(buffer);
    const aspect = dimensions.height / dimensions.width;
    const width = this.maxImageWidth * (widthPercent / 100);
    this.current.push(
      new ImageRun({
        data: buffer,
        transformation: {
          width,
          height: width * aspect,
        },
      }),
    );
    this.addParagraphOptions({
      alignment: AlignmentType.CENTER,
      spacing: {
        before: 200,
        after: 200,
      },
    });
  }

  table(node: Node) {
    // Table schema always has tableHead{1} tableBody{1}
    const [tableHeadNode, tableBodyNode] = node.children as [Node, Node];
    const rowNodes = [
      { node: tableHeadNode.child(0), tableHeader: true },
      ...tableBodyNode.children.map((node) => ({ node, tableHeader: false })),
    ];

    const actualChildren = this.children;
    const rows: TableRow[] = [];
    rowNodes.forEach(({ node: rowNode, tableHeader }) => {
      const cells: TableCell[] = [];
      rowNode.content.forEach((cell) => {
        this.children = [];
        if (tableHeader) {
          this.addRunOptions({ bold: true });
        }
        this.renderContent(cell);
        cells.push(
          new TableCell({
            children: this.children,
            margins: {
              top: 150,
              bottom: 150,
              left: 200,
              right: 200,
            },
            shading: tableHeader
              ? {
                  fill: "002164",
                }
              : undefined,
          }),
        );
      });
      rows.push(
        new TableRow({
          children: cells,
          tableHeader,
        }),
      );
    });

    this.maxImageWidth = MAX_IMAGE_WIDTH;
    const table = new Table({
      width: {
        size: 100,
        type: WidthType.PERCENTAGE,
      },
      margins: { top: 100, bottom: 60 },
      rows,
      layout: TableLayoutType.AUTOFIT,
    });
    actualChildren.push(
      new Paragraph({ text: "", spacing: { after: 20 } }), // Space before
      table,
      new Paragraph({ text: "", spacing: { before: 20 } }), // Space after
    );
    this.children = actualChildren;
  }

  $footnoteCounter = 0;

  footnote(node: Node) {
    const { current, nextRunOpts } = this;
    // Delete everything and work with the footnote inline on the current
    this.current = [];
    delete this.nextRunOpts;

    this.$footnoteCounter += 1;
    this.renderInline(node);
    this.footnotes[this.$footnoteCounter] = {
      children: [new Paragraph({ children: this.current })],
    };
    this.current = current;
    this.nextRunOpts = nextRunOpts;
    this.current.push(new FootnoteReferenceRun(this.$footnoteCounter));
  }

  closeBlock(node: Node, props?: IParagraphOptions) {
    const paragraph = new Paragraph({
      children: this.current,
      ...this.nextParentParagraphOpts,
      ...props,
    });
    this.current = [];
    delete this.nextParentParagraphOpts;
    this.children.push(paragraph);
  }
}

export class DocxSerializer {
  nodes: NodeSerializer;

  marks: MarkSerializer;

  constructor(nodes: NodeSerializer, marks: MarkSerializer) {
    this.nodes = nodes;
    this.marks = marks;
  }

  serialize(content: Node, options: Options) {
    const state = new DocxSerializerState(this.nodes, this.marks, options);
    state.renderContent(content);
    const doc = createDocFromState(state);
    return doc;
  }
}
