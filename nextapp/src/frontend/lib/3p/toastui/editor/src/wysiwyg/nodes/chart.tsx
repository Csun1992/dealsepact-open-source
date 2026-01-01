import { ProsemirrorNode, DOMOutputSpec } from "prosemirror-model";

import NodeSchema from "@/spec/node";
import { sanitizeHTML } from "@/sanitizer/htmlSanitizer";

import { getCustomAttrs, getDefaultCustomAttrs } from "../helper/node";
// @ts-ignore
import EditorDataStore from "../../../../../../../components/toast-ui-editor/editor-data-store";
import {
  ChartWithPlaceholdersSchema,
  TableSchemaWithPlaceholders,
  TableV2SchemaWithPlaceholders,
  // @ts-ignore
} from "../../../../../../../../lib/types/agent";
// @ts-ignore
import { sleep } from "../../../../../../../../lib/utils/utils";
// @ts-ignore
import { zip } from "../../../../../../../../lib/utils/array-util";
import { z } from "zod";
import ChartJS, { Chart as ChartConfig } from "chart.js/auto";

import React from "react";
import ReactDOM from "react-dom/client";
// import Logger from "~/app/_clientside/utils/logger";
// @ts-ignore
import Logger from "../../../../../../../../app/_clientside/utils/logger";

function Table({
  chart,
}: {
  chart:
    | z.infer<typeof TableSchemaWithPlaceholders>
    | z.infer<typeof TableV2SchemaWithPlaceholders>;
}) {
  if (chart.plotType === "table-v2") {
    // We shouldnt ever render this component
    Logger.error("unsupported-schema-for-table-render", {
      logData: {
        chart,
      },
    });
    return null;
  }
  return (
    <div onClick={() => console.log(chart)} className="flex justify-center">
      <table>
        <thead>
          <tr>
            {[" ", ...chart.columnNames].map((colName, idx) => (
              <th key={idx}>{colName}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {zip(chart.rowNames, chart.values).map(
            ([rowName, rowValues], rowIdx) => (
              <tr key={rowIdx}>
                <td>{rowName}</td>
                {rowValues.map((v, idx) => (
                  <td key={idx}>{v}</td>
                ))}
              </tr>
            ),
          )}
        </tbody>
      </table>
    </div>
  );
}

const cyrb53 = (str: string, seed = 0) => {
  let h1 = 0xdeadbeef ^ seed,
    h2 = 0x41c6ce57 ^ seed;
  for (let i = 0, ch; i < str.length; i++) {
    ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);

  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
};

async function waitForEl(htmlId: string) {
  let el = document.querySelector(`#${htmlId}`);
  while (el == null) {
    await sleep(50);
    el = document.querySelector(`#${htmlId}`);
  }
  return el;
}

const CHART_COLORS = [
  "#002164",
  "#005364",
  "#519872",
  "#857C8D",
  "#1E3A76",
  "#3C6C9F",
  "#6BA2B8",
  "#A3D5E6",
];

async function attachChartJsChartToId(
  htmlId: string,
  chart: z.infer<typeof ChartWithPlaceholdersSchema>,
) {
  const mount = await waitForEl(htmlId);

  if (chart.plotType === "table" || chart.plotType === "table-v2") {
    const root = ReactDOM.createRoot(mount);
    if (mount.querySelector("div")) {
      // Already mounted
      return;
    }
    root.render(<Table chart={chart} />);
  } else {
    if (mount.querySelector("canvas")) {
      // Already mounted
      return;
    }
    const canvas = document.createElement("canvas");

    canvas.style.paddingLeft = "20px";
    canvas.style.paddingRight = "20px";
    canvas.style.width = "100%";
    if (chart.plotType === "pie") {
      canvas.style.maxHeight = `600px`;
    }
    canvas.onclick = () => console.log(chart);

    mount.appendChild(canvas);
    const sourcesContainer = document.createElement("div");
    for (const sourceID of chart.sourceID) {
      const sup = document.createElement("sup");
      sup.innerText = `[${sourceID}]`;
      sourcesContainer.appendChild(sup);
    }
    sourcesContainer.className =
      "flex flex-row items-start justify-center pt-2";
    mount.appendChild(sourcesContainer);
    ChartConfig.defaults.color = "black";
    ChartConfig.defaults.font.size = 14;
    const isMultiColoredSingleDatasetChart =
      chart.plotType === "stacked-bar" || chart.plotType === "pie";
    new ChartJS(canvas, {
      type: chart.plotType === "stacked-bar" ? "bar" : chart.plotType,
      data: {
        labels: chart.xValues,
        datasets: zip(chart.yLabel, chart.yValues).map(
          ([label, data], idx) => ({
            label,
            data,
            backgroundColor: !isMultiColoredSingleDatasetChart
              ? CHART_COLORS[idx % CHART_COLORS.length]
              : data.map(
                  (_, dataIdx) => CHART_COLORS[dataIdx % CHART_COLORS.length],
                ),
          }),
        ),
      },
      options: {
        ...(chart.plotType === "stacked-bar" && {
          scales: { x: { stacked: true }, y: { stacked: true } },
        }),
        animation: false,
      },
    });
  }
}

export class Chart extends NodeSchema {
  get name() {
    return "chart";
  }

  get schema() {
    return {
      inline: true,
      attrs: {
        chartPlaceholder: { default: null },
        sectionId: { default: null },
        rawHTML: { default: null },
        ...getDefaultCustomAttrs(),
      },
      group: "inline",
      selectable: false,
      parseDOM: [
        {
          tag: "figure",
          getAttrs(dom: Node | string) {
            const sanitizedDOM = sanitizeHTML<DocumentFragment>(dom, {
              RETURN_DOM_FRAGMENT: true,
            }).firstChild as HTMLElement;
            const chartPlaceholder = sanitizedDOM.getAttribute(
              "data-chart-placeholder-id",
            );
            const sectionId = sanitizedDOM.getAttribute("data-section-id");
            const rawHTML = sanitizedDOM.getAttribute("data-raw-html");

            return {
              chartPlaceholder,
              sectionId,
              ...(rawHTML && { rawHTML }),
            };
          },
        },
      ],
      toDOM(node: ProsemirrorNode): DOMOutputSpec {
        const { attrs } = node;

        const { chartPlaceholder, sectionId } = attrs;
        const chartData = EditorDataStore.getInstance().getPlaceholderData(
          sectionId,
          chartPlaceholder,
        );
        const chartDataHash = cyrb53(JSON.stringify(chartData));
        const id = `editor-chart-${chartDataHash}`;
        if (chartData != null) {
          setTimeout(() => attachChartJsChartToId(id, chartData), 0);
        } else {
          Logger.error("failed-to-get-placeholder-data-for-chart-render", {
            logData: {
              sectionId,
              chartPlaceholder,
            },
          });
        }
        return [
          attrs.rawHTML ?? "figure",
          {
            ...(attrs.chartPlaceholder && {
              "data-chart-placeholder-id": attrs.chartPlaceholder,
            }),
            ...(chartData && {
              id,
            }),
            ...getCustomAttrs(attrs),
          },
          ``,
        ];
      },
    };
  }

  commands() {
    return {};
  }
}
