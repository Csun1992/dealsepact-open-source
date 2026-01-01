import { type z } from "zod";
import { useSlideTheme } from "../../pptx-editor-utils";
import { type SlideContentProps } from "./slide-content";
import ChartJS, { Chart as ChartConfig } from "chart.js/auto";
import { type PlotSchemaWithPlaceholders } from "~/lib/types/agent";
import { zip } from "~/lib/utils/array-util";
import { cn } from "~/app/_clientside/utils/style-util";
import { useEffect, useRef } from "react";
import InlineSource from "./inline-source";
import { useExportRef } from "../../export-provider";
import Logger from "~/app/_clientside/utils/logger";

function attachChart(
  chart: z.infer<typeof PlotSchemaWithPlaceholders>,
  canvas: HTMLCanvasElement,
  chartColors: string[],
) {
  ChartConfig.defaults.color = "black";
  ChartConfig.defaults.font.size = 14;
  const isMultiColoredSingleDatasetChart =
    chart.plotType === "stacked-bar" || chart.plotType === "pie";
  return new ChartJS(canvas, {
    type: chart.plotType === "stacked-bar" ? "bar" : chart.plotType,
    data: {
      labels: chart.xValues,
      datasets: zip(chart.yLabel, chart.yValues).map(([label, data], idx) => ({
        label,
        data,
        backgroundColor: !isMultiColoredSingleDatasetChart
          ? chartColors[idx % chartColors.length]
          : data.map((_, dataIdx) => chartColors[dataIdx % chartColors.length]),
      })),
    },
    options: {
      ...(chart.plotType === "stacked-bar" && {
        scales: { x: { stacked: true }, y: { stacked: true } },
      }),
      animation: false,
    },
  });
}

export default function ChartJsSlideContent({
  content,
  onSourceClicked,
  slideNumber,
}: SlideContentProps) {
  const exportRef = useExportRef<HTMLDivElement>({
    content,
    slideLayout: { slideType: "content", slideNumber },
  });
  const theme = useSlideTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<ChartConfig | null>(null);
  useEffect(() => {
    if (
      canvasRef.current == null ||
      chart == null ||
      chart.plotType == "table" ||
      chart.plotType == "table-v2"
    ) {
      return;
    }
    if (chartRef.current != null) {
      chartRef.current.destroy();
    }
    chartRef.current = attachChart(chart, canvasRef.current, theme.chartColors);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const { chart } = content;
  if (
    chart == null ||
    chart.plotType == "table" ||
    chart.plotType == "table-v2"
  ) {
    Logger.error("unexpected-table-in-chart-slide-content", {
      logData: { content, slideNumber },
    });
    return;
  }
  return (
    <div ref={exportRef}>
      <canvas
        ref={canvasRef}
        onClick={() => console.log(chart)}
        className={cn(
          "w-full px-8",
          chart.plotType === "pie" && `max-h-[400px]`,
        )}
      />
      {chart.sourceID.map((sourceID, idx) => (
        <InlineSource sourceId={sourceID} key={idx} onClick={onSourceClicked} />
      ))}
    </div>
  );
}
