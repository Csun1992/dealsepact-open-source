import { z } from "zod";
import {
  type AICallAttribution,
  chatCompletionStructured,
} from "/app/nextapp/src/server/api/ai-calls/ai-call-utils";
import { type QnAPair } from "/app/nextapp/src/server/api/types/ai-qa.types";
import { PlotSchema, TableSchema } from "~/lib/types/agent";
import { formatFinalAnswer } from "../ai-qa";
import { zip } from "~/lib/utils/array-util";
import { convertToPaddedMarkdownTable } from "~/lib/utils/workbook";

export const VisualizationSchema = z.object({
  plots: z.array(PlotSchema), // Array of plots.
  tables: z.array(TableSchema), // Array of tables.
});

const PlotReturnSchema = VisualizationSchema.extend({ unitLabel: z.string() });

export function formatTableToMarkdown(table: z.infer<typeof TableSchema>) {
  return convertToPaddedMarkdownTable([
    ["", ...table.columnNames],
    ...zip(table.rowNames, table.values).map(([rowName, rowValues]) => [
      rowName,
      ...rowValues,
    ]),
  ]);
}

export async function createPlotType(
  attribution: AICallAttribution,
  qAndAWithIds: QnAPair[],
  narrative: string,
): Promise<z.infer<typeof PlotReturnSchema> | undefined> {
  const visualizationData = qAndAWithIds.filter((item) =>
    ["Multiple Values", "Single Value"].includes(item.answer.answerType),
  );
  if (visualizationData.length === 0) {
    return;
  }

  const sectionPrompt = `
You are an experienced data visualization assistant. Your goal is to create Tables or Plots for different dataset based on the your manager's instructions that is given to you.  
The data visualization strategies will be used to create a Confidential Information Memorandum (CIM) and the readers of the document will be potential buyers.

## Input:
The input will be JSON fomrats. Each JSON contains:
1. sourceID: An integer which is a unique identifier of the data.
2. Granularity of the data
3. The description of the data
4. The timestamp and timeframe of the data
5. Value of some financial or operational data
6. Unit of measure for the data which may be empty string
      
## Follow these rules
1. **Follow following manager's instruction on visualization strategy for different dataset strictly**
${narrative}

2. **Data Handling and Formating Rules**:
* Presentation Choice
  - Decide whether to use plots or tables to present each dataset, following any specific instructions from the manager.
* Dataset Grouping
  - Combine multiple datasets into a single table or plot if instructed by the manager or if it makes logical sense to present them together.
* Convert all dollar values to thousands of dollars and round to the nearest integer.
  - Labeling: When displaying these values, use ($'000) as the label in plot legends or table headers.
* Round all other float number (such as percentage) to two decimal points. e.g. "3.8976%" -> "3.90%".
* Format large numbers with a comma. e.g. "1283890" -> "1,283,890"
* Example Conversion
  - Original Table:
    | Year |  Revenue ($)  |   Profit ($) |
    | 2021 |   719,231     |    253,717   |
    | 2022 |   1,027,900   |    700,100   | 

  - Converted table (values in thousands of dollars, rounded to the nearest integer):
    | Year | Revenue ($'000) |  Profit ($'000)|
    | 2021 |      719        |      254       |
    | 2022 |      1,028      |      700       | 

3. **Plot Requirements**:
* Each plot must have exactly one X-axis and one or more Y-values sharing the same X-axis.
* Define the X-axis (name and data key).
* Define one or more Y-axes (names, data keys, and units of measurement).
* Ensure the length of the X-axis matches the length of every Y-axis in the plot by trimming data as needed to ensure alignment.
* Avoid combining datasets with vastly different scales or with different units (e.g., raw revenue and growth rate should not be combined together).
* Put the unit of measurement for Y-values inside () beside the Y value name. For example: 'Revenue ($'000)'
* Provide legends for the plot.
* If the X-axis values are not numerical, present the values in a **concise** way to prevent label cluttering. For example, ['2024-11', '2024-12'] -> ['11/24', '12/24']

4. **Table Requirements**:
* Combine related data into a single table only if the data aligns properly in rows and columns.
* Define row names and column names.
* Provide a descriptive title for the table.
* For data with a unit of measurement, make sure to add unit of measure to the corresponding header of the table inside (). For example "Profit ($'000)" or "Growth Rate (%)".

## Output Format:
  #### If it should be visualized as a plot, output the data in JSON format:
    * sourceIDs: source IDs of the input data which will be provided to you. Incorporate all source IDs for the data you used to create the plot
    * plotType: Specify the type of plot ('line' vs 'bar').
    * xLabel: the label of x axis
    * xValues: values of the x-coordinates for the plot. If the values are long strings, think how to shorten them so that it can be plotted without overlapping each other
    * yLabel: the label of y axis, if it has unit of measurement, then put it inside (). For example: 'Revenue (MM$)'
    * yValues: values of the y-coordinates for the plot.
    * title: the title of the plot
    * unitLabel: the unit of measurement for the Y-axis. If no units found, output empty string ''
  
  #### If it should be rendered as a table, provide the table structure in JSON format with the following properties
    * sourceIDs: source IDs of the input data which will be provided to you. This incorporate all the source IDs for all the data you used in the table.
    * title: title description of the table
    * plotType: take the value 'table'
    * rowNames: Names for the rows 
    * columnNames: Names of the columns 
    * values: Data to be filled in the table as an array where each entry in the array represent a row of values in the table. 

## Example output:

{
  "plots": [
    {
      "sourceIDs": [1, 3],
      "plotType": "bar",
      "xLabel": "Month",
      "xValues": ['01/23', '02/23', '03/23', '04/23'],
      "yLabel": ["Revenue ($'000)", "Profit ($'000)"],
      "yValues": [[200, 701, 400, 302], [300, 99, 157, 217]],
      "title": "Monthly Revenue and Profit",
      "unitLabel": "$'000",
    }
  ],
  "tables": [
    {
      "sourceIDs": [2, 4, 5],
      "title": "Quarterly Sales Data",
      "plotType": "table",
      "rowNames": ["Q1", "Q2", "Q3", "Q4"],
      "columnNames": ["Product A ($'000)", "Product B ($'000)", "Product C ($'000)"],
      "values": [[7,900, 8,953, 7,569],[64, 55, 61],[300, 357, 296]],
    }
  ],
  "reasoning": "The 1, 3 source data share the same time frame and can be grouped together to show the revenue vs profit trend to identify differences. The 2,4,5 should be grouped together into a table that can easily compare the product quarter by quarter. The unit of measurement for the plot are converted into K$ to make the presentation visually appealing."
}
  `.trim();
  const userPrompt = `## Input:
${visualizationData
  .map(
    ({ answer, sourceID }) => `
#### Source ID: ${sourceID}
${formatFinalAnswer(answer)}
`,
  )
  .join("\n")}

## Output:
`.trim();
  const dataPresentationResponse = await chatCompletionStructured(
    {
      name: "createPlot",
      zod: {
        schema: PlotReturnSchema,
        name: "VisualizationSchema",
      },
      attribution,
    },
    {
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: sectionPrompt,
        },
        {
          role: "assistant",
          content:
            "Sure, give me the input data and I will give you the recommended plots and tables",
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
      temperature: 0,
    },
  );
  return dataPresentationResponse;
}
