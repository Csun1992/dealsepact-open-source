import { useEffect, useRef } from "react";
import { sleep } from "@trpc/server/unstable-core-do-not-import";
import type { Workbook, Worksheet, Cell, Row } from "exceljs";
import { type File } from "@prisma/client";
import { getCellText } from "~/lib/utils/workbook";

import "luckysheet/dist/plugins/css/pluginsCss.css";
import "luckysheet/dist/plugins/plugins.css";
import "luckysheet/dist/css/luckysheet.css";
import "luckysheet/dist/assets/iconfont/iconfont.css";
import "~/styles/luckysheet-overrides.css";
import Logger from "~/app/_clientside/utils/logger";

// Cell type docs https://dream-num.github.io/LuckysheetDocs/guide/cell.html#cell-attributes-table
interface LuckysheetCell {
  v?: string | number | boolean | Date;
  f?: string;
  m?: string;
  bg?: string;
  fc?: string;
  bl?: number;
  it?: number;
  ht?: number;
  vt?: number;
  ct?: {
    fa?: string;
    t: string;
  };
}

interface LuckysheetCellData {
  r: number;
  c: number;
  v: LuckysheetCell;
}

function convertCellRGBToRGBA(argb: string) {
  const a = argb.slice(0, 2);
  const rgb = argb.slice(2);
  return `#${rgb}${a}`;
}

export const supportedExcelFormatRegex = new RegExp(
  "^(" +
    "(?:\\[[^\\]]*\\])?" + // Optional bracketed tag like [Red]
    '(?:"[^"]+"|[A-Za-z0#?.,\\-_/() *$%:@+\\\\]+)+' + // Main tokens
    "(?:;" +
    "(?:\\[[^\\]]*\\])?" + // Optional bracketed tag in sections 2–4
    '(?:"[^"]+"|[A-Za-z0#?.,\\-_/() *$%:@+\\\\]+)+' +
    "){0,3}" +
    ")$",
);

export function isSupportedExcelFormatString(format: string): boolean {
  return supportedExcelFormatRegex.test(format);
}

function convertExcelToLuckysheet(
  workbook: Workbook,
  selectedSheetIdx: number,
) {
  let numRows = 0;
  let numCols = 1;
  return workbook.worksheets.map((worksheet: Worksheet, worksheetIdx) => {
    const sheetData: LuckysheetCellData[] = [];
    worksheet.eachRow({ includeEmpty: true }, (row: Row, rowNum: number) => {
      numRows += 1;
      row.eachCell({ includeEmpty: true }, (cell: Cell, colNum: number) => {
        numCols = Math.max(numCols, colNum);
        const luckysheetCell: LuckysheetCell = {};

        if (cell.value !== null && cell.value !== undefined) {
          if (cell.formula) {
            luckysheetCell.f = cell.formula;
            luckysheetCell.v = cell.result;
          } else {
            if (
              typeof cell.value === "boolean" ||
              typeof cell.value === "string" ||
              typeof cell.value === "number" ||
              cell.value instanceof Date
            ) {
              luckysheetCell.v = cell.value; // Raw value
            } else {
              luckysheetCell.v = getCellText(cell.value);
            }
          }
          luckysheetCell.m = cell.text;

          // Extract cell styles
          if (cell.style) {
            if (cell.style.numFmt) {
              // https://dream-num.github.io/LuckysheetDocs/zh/guide/cell.html#%E5%8D%95%E5%85%83%E6%A0%BC%E5%80%BC%E6%A0%BC%E5%BC%8F
              if (isSupportedExcelFormatString(cell.style.numFmt)) {
                luckysheetCell.ct = {
                  fa: cell.style.numFmt,
                  t: "n",
                };
              }
            }
            // Font styles
            if (cell.style.font) {
              if (cell.style.font.bold) luckysheetCell.bl = 1;
              if (cell.style.font.italic) luckysheetCell.it = 1;
              if (cell.style.font.color?.argb) {
                luckysheetCell.fc = convertCellRGBToRGBA(
                  cell.style.font.color.argb,
                );
              }
            }

            // Background color
            if (cell.style.fill) {
              if (cell.style.fill.type === "gradient") {
                // TODO support gradient
              } else {
                const bgColor =
                  cell.style.fill.fgColor?.argb ??
                  cell.style.fill.bgColor?.argb;
                if (bgColor) luckysheetCell.bg = convertCellRGBToRGBA(bgColor);
              }
            }

            // Alignment
            if (cell.style.alignment) {
              if (cell.style.alignment.horizontal) {
                const horizontalMap: Record<string, number> = {
                  center: 0,
                  left: 1,
                  right: 2,
                };
                luckysheetCell.ht =
                  horizontalMap[cell.style.alignment.horizontal] ?? 1;
              }
              if (cell.style.alignment.vertical) {
                const verticalMap: Record<string, number> = {
                  top: 0,
                  middle: 1,
                  bottom: 2,
                };
                luckysheetCell.vt =
                  verticalMap[cell.style.alignment.vertical] ?? 0;
              }
            }
          }
        }

        sheetData.push({
          r: rowNum - 1,
          c: colNum - 1,
          v: luckysheetCell,
        });
      });
    });

    return {
      name: worksheet.name,
      celldata: sheetData,
      row: numRows,
      column: numCols,
      status: worksheetIdx === selectedSheetIdx ? "1" : "0",
      order: worksheetIdx.toString(),
      index: worksheetIdx,
      color: "",
    };
  });
}

type Props = {
  workbook: Workbook;
  selectedSheetIdxOnLoad: number;
  file: File;
};
declare const luckysheet: unknown;
export default function LuckysheetReact({
  workbook,
  selectedSheetIdxOnLoad,
}: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    void (async () => {
      while (!("luckysheet" in window) || mountRef.current == null) {
        await sleep(50);
      }
      if (mountRef.current.childElementCount > 0) {
        return;
      }
      const data = convertExcelToLuckysheet(workbook, selectedSheetIdxOnLoad);
      // Config docs: https://dream-num.github.io/LuckysheetDocs/guide/config.html#configuration-item
      // Config code: https://github.com/dream-num/Luckysheet/blob/b418f33410028a96cbe109747a06d4b7b6797068/src/config.js#L4
      try {
        // @ts-ignore
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
        luckysheet.create({
          container: "luckysheet-container",
          sheetFormulaBar: true,
          showsheetbar: true,
          showtoolbar: false,
          showinfobar: false,
          showstatisticBar: false,
          showConfigWindowResize: true,
          fullscreenmode: false,
          loading: { enable: false, text: "" },
          userMenuItem: [],
          data,
        });
      } catch (error) {
        Logger.error("luckysheet-create-failure", { error, logData: {} });
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="relative h-full w-full">
      <div
        // Styles in luckysheet-overrides depend on this id
        id="luckysheet-container"
        ref={mountRef}
        className="absolute inset-0 h-full w-full"
      />
    </div>
  );
}
