import { ResolvedPos } from "prosemirror-model";
import {
  EditorState,
  Plugin,
  PluginKey,
  TextSelection,
  Transaction,
} from "prosemirror-state";
import { Node } from "prosemirror-model";
import { keymap } from "prosemirror-keymap";

function findSectionNodeInResolvedPos(pos: ResolvedPos) {
  let depth = 0;
  let node = pos.node(depth);
  while (node) {
    if (node.type.name === "section") {
      return { node, depth };
    }
    depth++;
    node = pos.node(depth);
  }
  return null;
}

export default function getSectionPlugins() {
  const clampSelectionPlugin = new Plugin({
    appendTransaction(_, oldState, newState) {
      const { from, to } = newState.selection;
      const { doc } = newState;

      const $from = doc.resolve(from);
      const $to = doc.resolve(to);

      const sectionParentFrom = findSectionNodeInResolvedPos($from);
      const sectionParentTo = findSectionNodeInResolvedPos($to);

      // If the selection spans multiple nodes, clamp it to the boundary of the section
      if (
        sectionParentFrom != null &&
        sectionParentTo != null &&
        sectionParentFrom.node !== sectionParentTo.node
      ) {
        let clampedSelection;
        if (newState.selection.$anchor.pos < newState.selection.$head.pos) {
          const clampedTo = Math.min(to, $from.end(sectionParentFrom.depth));
          clampedSelection = TextSelection.create(doc, from, clampedTo);
        } else {
          const clampedFrom = Math.max(from, $to.start(sectionParentTo.depth));
          clampedSelection = TextSelection.create(doc, clampedFrom, to);
        }

        return newState.tr.setSelection(clampedSelection);
      }

      return null;
    },
  });

  const blockSectionDeletionPlugin = new Plugin({
    filterTransaction(tr: Transaction, state) {
      if (tr.getMeta("bypass-section-transaction-filters")) {
        return true;
      }
      // Find all positions of `section` nodes in the document
      const sectionPositions: { pos: number; size: number }[] = [];
      state.doc.descendants((node: Node, pos: number) => {
        if (node.type.name === "section") {
          sectionPositions.push({ pos, size: node.nodeSize });
        }
      });

      // Check if any transaction step affects a section node
      for (const { pos, size } of sectionPositions) {
        const nodeStart = pos;
        const nodeEnd = pos + size;

        const affectsSection = tr.steps.some((step) => {
          const { from, to } = step as { from?: number; to?: number };
          if (from == null || to == null) return false;

          // Check if the step fully overlaps the section node
          return from <= nodeStart && to >= nodeEnd;
        });

        if (affectsSection) {
          return false;
        }
      }

      return true;
    },
  });

  const backspaceBlockNodePlugin = keymap({
    Backspace: (state: EditorState, dispatch?: (tr: Transaction) => void) => {
      const { $cursor } = state.selection as { $cursor?: ResolvedPos };
      if ($cursor == null) {
        return false;
      }
      const section = findSectionNodeInResolvedPos($cursor);
      if (section == null) {
        return false;
      }
      const shouldBlock = $cursor.pos - 1 === $cursor.start(section.depth);
      return shouldBlock;
    },
    Delete: (state: EditorState, dispatch?: (tr: Transaction) => void) => {
      const { $cursor } = state.selection as { $cursor?: ResolvedPos };
      if ($cursor == null) {
        return false;
      }
      const nextNode = state.doc.nodeAt($cursor.pos + 1);
      return nextNode == null;
    },
  });

  const rejectUpdatesInGeneratingNodesPlugin = new Plugin({
    filterTransaction(tr, state) {
      if (tr.getMeta("bypass-section-transaction-filters")) {
        return true;
      }
      const { doc } = state;

      for (const step of tr.steps) {
        if (step.from !== undefined && step.to !== undefined) {
          let isNodeGenerating = false;
          doc.nodesBetween(step.from, step.to, (node, pos) => {
            if (node.attrs?.isGenerating) {
              isNodeGenerating = true;
              return false;
            }
          });
          if (isNodeGenerating) {
            return false;
          }
        }
      }

      return true;
    },
  });

  return [
    backspaceBlockNodePlugin,
    clampSelectionPlugin,
    blockSectionDeletionPlugin,
    rejectUpdatesInGeneratingNodesPlugin,
  ];
}
