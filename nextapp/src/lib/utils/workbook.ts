import type { CellValue, Workbook, Worksheet } from "exceljs";
import { invariant } from "./utils";

type CellIndex = { rowIndex: number; colIndex: number };
type RangeComponent = {
  sheetName: string | null;
  start: CellIndex;
  end: CellIndex;
};

export const parseExcelRange = (range: string): RangeComponent => {
  // Split the range into sheet name and cell range
  const sheetSplit = range.split("!");
  invariant(sheetSplit.length >= 1, "Invalid range format");

  const hasSheetName = sheetSplit.length > 1;
  const sheetName = hasSheetName
    ? sheetSplit[0]!.replace(/^'/, "").replace(/'$/, "")
    : null;

  const cellRange = hasSheetName ? sheetSplit[1] : sheetSplit[0];
  invariant(cellRange !== undefined, "Cell range is not undefined");

  // Extract start and end cells
  const cells = cellRange.split(":");

  const startCell = cells[0];
  invariant(startCell !== undefined, "Start cell must be defined");

  const endCell = cells.length > 1 ? cells[1] : cells[0];
  invariant(endCell !== undefined, "End cell must be defined");

  const parseCell = (cell: string): CellIndex => {
    const regex = /^([A-Z]+)(\d+)$/i;
    const match = regex.exec(cell);
    invariant(match !== null, `Invalid cell format: ${cell}`);

    const colLetters = match[1];
    const rowNumber = match[2];

    invariant(
      colLetters !== undefined && rowNumber !== undefined,
      "Invalid cell components",
    );

    // Convert column letters to column index
    invariant(colLetters.length > 0, "Column letters cannot be empty");
    const colLettersArray = colLetters.toUpperCase().split("");
    invariant(colLettersArray.length > 0, "Column letters array is empty");

    const colIndex = colLettersArray.reduce((acc, char) => {
      const charCode = char.charCodeAt(0);
      invariant(
        charCode >= 65 && charCode <= 90,
        `Invalid column letter: ${char}`,
      );
      return acc * 26 + (charCode - 64);
    }, 0);

    const rowIndex = parseInt(rowNumber, 10);
    invariant(!isNaN(rowIndex), `Invalid row number: ${rowNumber}`);

    return {
      rowIndex: rowIndex - 1,
      colIndex: colIndex - 1,
    };
  };

  return {
    sheetName,
    start: parseCell(startCell),
    end: parseCell(endCell),
  };
};

export const getColumnLetter = (colNumOneBased: number): string => {
  let col = "";
  let num = colNumOneBased;

  while (num > 0) {
    const remainder = (num - 1) % 26;
    col = String.fromCharCode(65 + remainder) + col;
    num = Math.floor((num - 1) / 26);
  }

  return col;
};

const getColumnLetters = (colCount: number): string[] => {
  const letters = [];
  for (let i = 0; i < colCount; i++) {
    const letter = getColumnLetter(i + 1); // Excel columns are 1-based
    letters.push(letter);
  }
  return letters;
};

function formatDate(date: Date): string {
  const year = date.getFullYear().toString().slice(-2); // Last two digits of the year
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Zero-padded month
  const day = String(date.getDate()).padStart(2, "0"); // Zero-padded day

  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();

  // Check if time is effectively 00:00:00
  const isRoundDate = hours === 0 && minutes === 0 && seconds === 0;

  if (isRoundDate) {
    return `${month}/${day}/${year}`;
  }

  // Format time with zero-padded values
  const time = [
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    String(seconds).padStart(2, "0"),
  ].join(":");

  return `${month}/${day}/${year} ${time}`;
}

function formatNumberForCell(value: number): string {
  return Number.isInteger(value) ? value.toString() : value.toFixed(2);
}

export function getCellText(cell: CellValue): string {
  if (cell == null) return "";
  if (typeof cell === "string") return cell;
  if (typeof cell === "number") return formatNumberForCell(cell);
  if (typeof cell === "boolean") return cell ? "TRUE" : "FALSE";
  if (cell instanceof Date) return formatDate(cell);

  if ("richText" in cell) {
    return cell.richText.map((rt) => rt.text).join("");
  }
  if ("hyperlink" in cell) {
    return `${cell.text} (${cell.hyperlink})`;
  }
  if ("formula" in cell || "sharedFormula" in cell) {
    const result = cell.result;
    if (result instanceof Object && "error" in result) {
      return result.error;
    }
    return result !== undefined ? getCellText(result) : ""; // Formula result
  }
  if ("error" in cell) {
    return cell.error; // Show error code
  }
  console.error("unknown-cell-object_type-encountered-in-excel-markdown", cell);
  return ""; // Default for unhandled types
}

function getCellTextMarkdownTableFriendly(cell: CellValue) {
  return getCellText(cell).slice(0, 100).replaceAll("\n", "\\n");
}

export function generateMarkdownFromWorksheet(worksheet: Worksheet, n: number) {
  const allRows = Array.from(worksheet.getRows(1, worksheet.rowCount) ?? []);
  let lastRowIdx = allRows.length - 1;
  while (lastRowIdx > 0 && allRows[lastRowIdx]!.actualCellCount === 0) {
    lastRowIdx--;
  }
  // Remove trailing empty rows
  const rows = allRows.slice(0, lastRowIdx + 1);

  const headerRow = ["", ...getColumnLetters(worksheet.columnCount)];
  const rowForMarkdownConversion = [headerRow];

  const firstRows = rows.slice(0, n);
  for (const row of firstRows) {
    const rowValues = Array.isArray(row.values)
      ? row.values
      : Object.values(row.values);
    rowValues[0] = row.number;
    rowForMarkdownConversion.push(
      rowValues.map(getCellTextMarkdownTableFriendly),
    );
  }

  // Add separator if there are rows between first n and last n rows
  if (rows.length > 2 * n) {
    rowForMarkdownConversion.push(headerRow.map(() => "..."));
  }

  const lastRows =
    rows.length > 2 * n ? rows.slice(-n) : rows.slice(n, rows.length);
  for (const row of lastRows) {
    const rowValues = Array.isArray(row.values)
      ? row.values
      : Object.values(row.values);
    rowValues[0] = row.number;
    rowForMarkdownConversion.push(
      rowValues.map(getCellTextMarkdownTableFriendly),
    );
  }

  return convertToPaddedMarkdownTable(rowForMarkdownConversion);
}

export function generateMarkdownFromWorkbook(
  workbook: Workbook,
  n: number,
): string {
  let markdown = "";

  workbook.eachSheet((worksheet) => {
    markdown += generateMarkdownFromWorksheet(worksheet, n);
    markdown += "\n";
  });

  return markdown;
}

export function convertToPaddedMarkdownTable(_data: unknown[][]): string {
  if (_data.length === 0 || _data[0]!.length === 0) {
    throw new Error("Data must contain at least one row and one column.");
  }

  // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
  const data = _data.map((row) => row.map((d) => `${d}`));

  // Calculate the maximum width for each column
  const columnWidths = data[0]!.map((_, colIndex) =>
    Math.max(...data.map((row) => (row[colIndex] ?? "").length)),
  );

  // Helper to format a cell with padding
  const padCell = (cell: string, width: number): string =>
    cell.padEnd(width, " ");

  // Helper to format a row with padding
  const formatRow = (row: string[]): string =>
    `| ${row.map((cell, i) => padCell(cell || "", columnWidths[i]!)).join(" | ")} |`;

  // Create the header and divider rows
  const [headerRow, ...rows] = data;
  const header = formatRow(headerRow!);
  const divider = `| ${columnWidths.map((width) => "-".repeat(width)).join(" | ")} |`;

  // Format the body rows
  const body = rows.map(formatRow).join("\n");

  // Combine all parts into the Markdown table
  return [header, divider, body].join("\n");
}
