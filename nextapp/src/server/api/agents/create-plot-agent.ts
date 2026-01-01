import { z } from "zod";
import {
  type AICallAttribution,
  chatCompletionStructured,
} from "/app/nextapp/src/server/api/ai-calls/ai-call-utils";
import { type QnAPair } from "/app/nextapp/src/server/api/types/ai-qa.types";
import { formatFinalAnswer } from "../ai-qa";
import { PlotSchema } from "~/lib/types/agent";
import { type SubsectionContent } from "~/lib/types/default-outline";
import { convertSubsectionContentToPrompt } from "./agent-utils/writer-agent-utils";

const createPlotAiOutputSchema = z.object({
  reasoning: z.string(),
  chart: PlotSchema.or(z.null()),
});

export async function createPlot(
  attribution: AICallAttribution,
  qAndAWithIds: QnAPair[],
  content: SubsectionContent,
  companyDescription: string,
): Promise<z.infer<typeof PlotSchema> | null> {
  const visualizationData = qAndAWithIds.filter((item) =>
    ["Multiple Values", "Single Value"].includes(item.answer.answerType),
  );
  if (visualizationData.length === 0) {
    return null;
  }

  const sectionPrompt = `
# Role
You are an experienced data visualization assistant. Your goal is to create Tables or Plots for different dataset based on the your manager's instructions that is given to you.  
The data visualization strategies will be used to create a Confidential Information Memorandum (CIM) and the readers of the document will be potential buyers.

## The company for sale is:
${companyDescription}

## Input:
You will be given
1. Requirements: The requirements from the manager.
2. Data in the form of question and answer pairs which will each contain:
  a. A question
  b. An answer to the question
  c. A source ID for this question
      
## Follow these rules

### Follow following manager's instruction on visualization strategy for different dataset strictly
 - If a few values are missing from the requested plot, output only data for the available data.
 - If a value is not present but a very similar value is, include the similar value (example if 2024 Adjusted EBITDA is not available but 2024 SDE (Seller's Discretionary Earnings) is available, then output 2024 SDE)
 - If no data that relates to the plot is available, then do not output a plot.
 - Do not ever make up any numbers. Every number you output should be grounded in data from the question and answer pairs.

1. First reason about the problem
  1.1. Compare the available data to the manager's request and determine whether it can be completed.
  1.2. State any alterations that need to be made.
2. Then output the plot JSON, or null if it is not possible to do so.


### Data Handling and Formating Rules:
* Convert all dollar values to thousands of dollars and round to the nearest integer.
  - Labeling: When displaying these values, use ($'000) as the label in plot legends.
* Round all other float number (such as percentage) to two decimal points. e.g. "3.8976%" -> "3.90%".
* Format large numbers with a comma. e.g. "1283890" -> "1,283,890"

### Plot Requirements:
* Each plot must have exactly one X-axis and one or more Y-values sharing the same X-axis.
* Define the X-axis (name and data key).
* Define one or more Y-axes (names, data keys, and units of measurement).
* Ensure the length of the X-axis matches the length of every Y-axis in the plot by trimming data as needed to ensure alignment.
* Avoid combining datasets with vastly different scales or with different units (e.g., raw revenue and growth rate should not be combined together).
* Put the unit of measurement for Y-values inside () beside the Y value name. For example: 'Revenue ($'000)'
* Provide legends for the plot.
* If the X-axis values are not numerical, present the values in a **concise** way to prevent label cluttering. For example, ['2024-11', '2024-12'] -> ['11/24', '12/24']

## Output Format:
#### You don't have to try to incorporate all sources IDs and questions that are passed to you. Ignore the source IDs that are not used in either plots or tables
#### Provide the table structure in JSON format with the following properties
  * sourceIDs: source IDs of the input data which will be provided to you. Incorporate source IDs for the data you used to create the table. Do **NOT** include the IDs that are not related to the table
  * title: title description of the table
  * plotType: take the value 'table'
  * rowNames: Names for the rows 
  * columnNames: Names of the columns 
  * values: Data to be filled in the table as an array where each entry in the array represent a row of values in the table. 

## Example output:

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
  `.trim();

  const createPlotResult = await chatCompletionStructured(
    {
      name: "createPlot",
      zod: {
        schema: createPlotAiOutputSchema,
        name: "PlotSchema",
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
          role: "user",
          content: `I need you to help me create a chart that matches these requirements:

${convertSubsectionContentToPrompt(content, 1)}`,
        },
        {
          role: "assistant",
          content:
            "Sure, give me the input data and I will give you the recommended plots",
        },
        {
          role: "user",
          content: `## Input:
${visualizationData
  .map(
    ({ answer, sourceID }) => `
### Source ID: ${sourceID}
${formatFinalAnswer(answer)}
`,
  )
  .join("\n")}

## Output:
`.trim(),
        },
      ],
      temperature: 0,
    },
  );
  return createPlotResult.chart;
}
