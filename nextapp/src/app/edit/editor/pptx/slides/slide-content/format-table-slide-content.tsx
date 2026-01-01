import { type z } from "zod";
import { useSlideTheme } from "../../pptx-editor-utils";
import { type SlideContentProps } from "./slide-content";
import { type TableV2SchemaWithPlaceholders } from "~/lib/types/agent";
import Logger from "~/app/_clientside/utils/logger";
import InlineSource from "./inline-source";
import { useExportRef } from "../../export-provider";

interface TableProps extends SlideContentProps {
  chart: z.infer<typeof TableV2SchemaWithPlaceholders>;
}

function Table({ chart, onSourceClicked, content, slideNumber }: TableProps) {
  const exportRef = useExportRef<HTMLTableElement>({
    content,
    slideLayout: { slideType: "content", slideNumber },
  });
  const theme = useSlideTheme();
  return (
    <div
      onClick={() => console.log(chart)}
      className="flex w-full flex-col items-center"
    >
      <table className="w-full border-collapse" ref={exportRef}>
        <thead>
          <tr
            className="font-medium text-white"
            style={{ backgroundColor: theme.colorSecondary }}
          >
            {chart.rows[0]!.map((colName, idx) => (
              <th className="border-2 border-white p-1 text-start" key={idx}>
                {colName}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {chart.rows.slice(1, chart.rows.length).map((row, rowIdx) => (
            <tr
              key={rowIdx}
              style={{
                backgroundColor:
                  theme.colorSecondary + (rowIdx % 2 === 0 ? "40" : "20"),
              }}
            >
              {row.map((v, colIdx) => (
                <td className="border-2 border-white p-1" key={colIdx}>
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div>
        {chart.sourceIds.map((sourceID, idx) => (
          <InlineSource
            sourceId={sourceID}
            key={idx}
            onClick={onSourceClicked}
          />
        ))}
      </div>
    </div>
  );
}

export default function TableSlideContent(props: SlideContentProps) {
  const { chart } = props.content;

  if (chart == null || chart.plotType !== "table-v2") {
    // We should only ever render this using table-v2
    Logger.error("unsupported-schema-for-table-render-slide", {
      logData: {
        chart,
      },
    });
    return null;
  }
  return <Table {...props} chart={chart} />;
}
