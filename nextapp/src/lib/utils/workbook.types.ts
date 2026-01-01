import { type EvaluatedCell } from "~/server/3p/microsoft";
import Logger from "~/server/utils/logger";
import { zip } from "~/lib/utils/array-util";
import {
  type ExcelCellValue,
  type ExcelCellValuePrimitive,
  type ExcelResult,
} from "~/server/api/types/excel.types";

export function excelResultToValueString(excelResult: ExcelResult): string {
  return JSON.stringify(excelResultToValues(excelResult));
}

export function excelResultToValues(
  excelResult: ExcelResult,
):
  | ExcelCellValuePrimitive
  | ExcelCellValuePrimitive[]
  | ExcelCellValuePrimitive[][] {
  if (excelResult.type === "single-value") {
    return excelResult.value.value;
  } else if (excelResult.type === "1d-range") {
    return excelResult.value.map((v) => v.value);
  } else if (excelResult.type === "2d-range") {
    return excelResult.value.map((row) => row.map((v) => v.value));
  } else {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const _exhaustiveCheck: never = excelResult;
    throw new Error(
      `Unhandled ExcelResult type: ${JSON.stringify(excelResult)}`,
    );
  }
}

export function getExcelResultFromRawAPIOutput(
  raw: EvaluatedCell | null,
): ExcelResult | null {
  if (raw == null) {
    return null;
  }
  const { values, text, formulas } = raw;
  if (values == null || text == null || formulas == null) {
    if (values != null || text != null || formulas != null) {
      Logger.error("get-excel-result-mixed-null-and-nonnull", { data: raw });
    }
    return null;
  }

  if (values.length !== text.length || values.length !== formulas.length) {
    Logger.error("get-excel-result-mixed-2d-size", { data: raw });
    return null;
  } else {
    for (const [idx, [valueRow, textRow, formulaRow]] of zip(
      values,
      text,
      formulas,
    ).entries()) {
      if (
        valueRow.length !== textRow.length ||
        valueRow.length !== formulaRow.length
      ) {
        Logger.error("get-excel-result-mixed-1d-size", {
          data: { idx, valueRow, textRow, formulaRow, raw },
        });
        return null;
      }
    }
  }

  if (values.length > 1) {
    const twoDValue = zip(values, text, formulas).map(
      ([valueRow, textRow, formulasRow]) =>
        zip(valueRow, textRow, formulasRow).map(([value, text, formula]) =>
          convertSingleRawExcelResultToTyped(value, text, formula),
        ),
    );
    return {
      type: "2d-range",
      value: twoDValue,
    };
  }

  const valueRow = values[0]!;
  const textRow = text[0]!;
  const formulasRow = formulas[0]!;
  if (
    valueRow.length === 1 &&
    textRow.length === 1 &&
    formulasRow.length === 1
  ) {
    return {
      type: "single-value",
      value: convertSingleRawExcelResultToTyped(
        valueRow[0],
        textRow[0]!,
        formulasRow[0]!,
      ),
    };
  }

  return {
    type: "1d-range",
    value: zip(valueRow, textRow, formulasRow).map(([value, text, formula]) =>
      convertSingleRawExcelResultToTyped(value, text, formula),
    ),
  };
}

function convertSingleRawExcelResultToTyped(
  rawValue: unknown,
  rawText: string,
  rawFormula: string | number,
): ExcelCellValue {
  const formula = rawFormula;
  const text = rawText;
  let val: ExcelCellValuePrimitive;
  if (
    typeof rawValue === "string" ||
    typeof rawValue === "number" ||
    typeof rawValue === "boolean" ||
    rawValue instanceof Date ||
    rawValue == null
  ) {
    val = rawValue ?? null;
  } else {
    val = null;
  }
  return {
    value: val,
    text,
    formula,
  };
}
