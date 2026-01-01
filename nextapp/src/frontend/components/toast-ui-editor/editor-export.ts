import { type ProsemirrorNode } from "prosemirror-model";
import Logger from "~/app/_clientside/utils/logger";
import { defaultDocxSerializer } from "~/lib/prosemirror-export/schema";
import { writeDocx } from "~/lib/prosemirror-export/utils";

export function prepareHtmlForExport(rangeOrElement: Range | HTMLElement) {
  const container = document.createElement("div");
  if (rangeOrElement instanceof Range) {
    container.appendChild(rangeOrElement.cloneContents());
  } else {
    const clonedElement = rangeOrElement.cloneNode(true);
    container.appendChild(clonedElement);
  }

  const clonedCanvases = Array.from(container.querySelectorAll("canvas"));
  const clonedSupElements = Array.from(container.querySelectorAll("sup"));
  if (clonedCanvases.length === 0 && clonedSupElements.length === 0) {
    // No canvases in the cloned selection; no need to manipulate dom
    return container;
  }

  // We need to use the original/real canvases to get the dataURL or things dont work
  const allRealCanvases = Array.from(document.querySelectorAll("canvas"));
  const selectedRealCanvases: HTMLCanvasElement[] = [];

  if (rangeOrElement instanceof Range) {
    for (const realCanvas of allRealCanvases) {
      // If the range intersects this real <canvas>, assume it's in the selection
      // (Some older browsers may not support intersectsNode)
      try {
        if (rangeOrElement.intersectsNode(realCanvas)) {
          selectedRealCanvases.push(realCanvas);
        }
      } catch (err) {
        console.error(
          "Failed to copy charts to clipboard.\nintersectsNode error:",
          err,
        );
      }
    }
  } else {
    selectedRealCanvases.push(...rangeOrElement.querySelectorAll("canvas"));
  }

  clonedCanvases.forEach((clonedCanvas, i) => {
    const matchingRealCanvas = selectedRealCanvases[i];
    if (!matchingRealCanvas) return;

    const dataURL = matchingRealCanvas.toDataURL();
    const img = document.createElement("img");
    img.src = dataURL;

    clonedCanvas.parentNode?.replaceChild(img, clonedCanvas);
  });

  // We don't want to copy/paste sources like [1][2][3]. Strip all <sup> tags from the HTML.
  clonedSupElements.forEach((sup) => {
    sup.parentNode?.removeChild(sup);
  });

  return container;
}

export async function exportProsemirrorNode(
  node: ProsemirrorNode,
  filename: string,
  editorRoot: HTMLElement,
) {
  const canvases = await Promise.all(
    Array.from(editorRoot.querySelectorAll("canvas")).map(
      async (canvasEl) =>
        new Promise<{ buffer: Buffer; placeholder: string } | null>(
          (resolve) => {
            canvasEl.toBlob((blob) => {
              if (!blob) return resolve(null);
              const reader = new FileReader();
              const placeholder = canvasEl.parentElement?.getAttribute(
                "data-chart-placeholder-id",
              );
              if (placeholder == null) {
                Logger.error(
                  "docx-export-failed-to-find-placeholder-id-for-chart",
                  { logData: {} },
                );
                return resolve(null);
              }
              reader.onload = () =>
                resolve({
                  buffer: Buffer.from(reader.result as ArrayBuffer),
                  placeholder: placeholder,
                });
              reader.readAsArrayBuffer(blob);
            });
          },
        ),
    ),
  );
  const getImageBuffer = (placeholder: string) =>
    canvases.find((canvas) => canvas?.placeholder === placeholder)?.buffer;
  const wordDocument = defaultDocxSerializer.serialize(node, {
    getImageBuffer,
  });

  await writeDocx(wordDocument, (buffer) => {
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });
}
