import { z } from "zod";

export const TableSchema = z.object({
  sourceID: z.array(z.number()),
  title: z.string(), // Title of the table.
  plotType: z.enum(["table"]),
  rowNames: z.array(z.string()), // Names for the rows.
  columnNames: z.array(z.string()), // Names for the columns.
  values: z.array(z.array(z.string())), // Keys of the data included in the table.
});

export const PlotSchema = z.object({
  sourceID: z.array(z.number()),
  plotType: z.enum(["bar", "line", "pie", "stacked-bar"]), // Plot type.
  xLabel: z.string(), // X-axis information.
  xValues: z.array(z.string()),
  yLabel: z.array(z.string()), // Array of Y-axes (multiple allowed).
  unitLabel: z.string().optional(),
  yValues: z.array(z.array(z.number())),
  title: z.string(), // Title of the plot.
});

export const TableV2Schema = z.object({
  plotType: z.enum(["table-v2"]),
  sourceIds: z.array(z.number()),
  title: z.string(),
  rows: z.array(z.array(z.string())),
});

export const PlotSchemaWithPlaceholders = PlotSchema.extend({
  placeholder: z.string(),
});

export const TableSchemaWithPlaceholders = TableSchema.extend({
  placeholder: z.string(),
});

export const TableV2SchemaWithPlaceholders = TableV2Schema.extend({
  placeholder: z.string(),
});

export const ChartWithPlaceholdersSchema = z.union([
  PlotSchemaWithPlaceholders,
  TableSchemaWithPlaceholders,
  TableV2SchemaWithPlaceholders,
]);
