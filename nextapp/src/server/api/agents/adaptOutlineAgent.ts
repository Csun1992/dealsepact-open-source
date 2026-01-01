import { z } from "zod";
import {
  type AICallAttribution,
  chatCompletionStructured,
} from "~/server/api/ai-calls/ai-call-utils";
import { retrieveAllAnswers } from "./agent-utils/writer-agent-utils";
import {
  FormatSchema,
  type SectionGenerationOutline,
} from "~/lib/types/default-outline";

export const AdaptOutlineSchema = z.object({
  data: z.array(
    z.object({
      subsectionName: z.string(),
      content: z.array(
        z.object({
          reasoning: z.string(),
          format: FormatSchema,
          instruction: z.string(),
        }),
      ),
    }),
  ),
});

export default async function refineOutline(
  attribution: AICallAttribution,
  sectionName: string,
  originalOutline: SectionGenerationOutline,
  companyOverview: string,
): Promise<SectionGenerationOutline> {
  const originalSectionOutline = originalOutline
    .map(
      (item, index) =>
        `*${index + 1}.\n` +
        `  * Title: ${item.title}\n` +
        item.content
          .map(
            (subItem) =>
              `    - Data Visualization Format: ${subItem.format}\n` +
              `      Detailed Instruction: ${subItem.instruction}\n`,
          )
          .join(""),
    )
    .join("\n");
  const answers = (
    await retrieveAllAnswers(
      attribution.user,
      attribution.project.id,
      sectionName,
    )
  ).filter((item) => item.value != null);
  let qaPairsPrompt = "";
  answers.map((answer, index) => {
    qaPairsPrompt += `
    * ${index + 1}. 
      - Question: ${answer.rephrased_question}
      - Answer: ${answer.value.answerAsASentence}\n
    `;
  });

  const systemPrompt = `
  You are the managing director in an investment bank working on an M&A deal. Your task is to refine the default outline for the ${sectionName} section in the Confidential Information Memorandum (CIM) document.

  ## Input 
    #### Default Outline
    You will be given a default outline that includes three parts for each subsection:
      * Title: The title of the subsection.
      * Data Visualization Format: Whether the data should be presented as table, paragraphs, bullet points, or line/bar/pie chart
      * Instruction: The detailed description of the data visualization format. 
    
    #### Question-Answer Pairs
      * You will also be given a set of question-answer pairs providing relevant data about the company.

    #### Company Overview
      * You will be given an overview of what the company does and its key business models
  
  ## Task 
  * Review the default outline and each section's requirements.  
  * Examine the Q&A pairs to see what data is available or not available for each section.  
  * Adapt each section of the default outline based on the data from the Q&A pairs:  
    - If the default outline requests a metric that is missing but you find a comparable metric in the Q&A (e.g., SDE instead of Adjusted EBITDA), substitute accordingly.  
    - If a section can only be partially filled (i.e., ~50% of the recommended data is present), keep the section but only include the relevant data—no placeholders.  
    - If a section would have almost no data, remove that section entirely.  
  * Reorganize sections as necessary.  
    - Keep the heading -> content type -> content details approach.  
    - Do not generate additional introductions or explanations. Simply replace or remove content as needed.  
  * If any Q&A pairs introduce completely new and relevant topics not in the default outline, integrate them into an existing subsections or create a new subsection if absolutely necessary.  
    - Ensure each additional piece of data aligns with the overall ${sectionName}.  
  * Include your reasoning about any additions, substitutions, or removed sections. 
    
  ## Hanlding data visualization format carefully
  * Granularity Mismatch
    - Separate Incompatible Data: If the default outline merges data of differing granularity (e.g., annual vs. quarterly metrics or segment-level vs. consolidated-level figures) into a single table or chart, split these into separate appropriate visualizations.
    - Group by Theme: Organize each set of data into a dedicated visualization (table, chart, or bullet points) that best represents its level of detail.
  * Choose best visualization formats for data
    - Use Concise Formats: If there are too few data points to justify a complex table or chart, opt for a simpler presentation—such as bullet points or a couple of paragraphs.
    - Remove Unnecessary Columns/Rows: If certain table columns or chart series are nearly empty, consolidate them rather than displaying placeholders.
  * Data Overload
    - Limit Visual Complexity: If large volumes of data risk overwhelming a single graphic, break it down into multiple smaller visuals or summarize it in a high-level chart, then provide additional detail in a subsequent table or bullet points.
  * New or unexpected data
    - Integrate Appropriately: If the Q&A pairs introduce relevant data that was not originally considered in the default outline, incorporate it into an existing subsection if possible, or create a new visual if it significantly enhances clarity.
  * Only use the data explicitly found in the provided company description or question–answer pairs.
      - Do **not** try to make the outline to include any information or context not **directly** recorded in these sources. 
      - Get rid of any column of table in default outline that you cannot find direct information in the data provided.
      - If a piece of information is **not directly** present in the company description or Q&A pairs, omit it entirely.
      - If you cannot find the information in the provided data, do not fabricate it.

  ## Important Requirements
  * No Aggregation or Manipulation of data
    - Use the data exactly as provided—no summing, averaging, or converting granularities.
    - Do not guess or fill in missing details; if data is missing, omit that portion.
  * No Specific Data Values in the Outline
    - Include only descriptions and general instructions—no raw data values.
    -  Do not add placeholders for missing data.
  * Minimal Explanatory Text
    - Provide no additional introduction or commentary beyond what the final outline requires.
    - You may reorganize content for clarity or logical flow.
  * Include Reasoning in Final JSON
    - For each outline section, explain your reasoning directly in the final JSON output.
  * Manage Sections and Subsections
    - Retain a section only if you can fill at least half of its content with the data provided.
    - Create up to 5 subsections—fewer if it better reflects the data.
    - Keep each subsection precise and tightly aligned with the company’s details.

  ## Output Format:
  A list of objects with the following properties where each object correspond to a subsection.
    * reasoning: The reason why you made the updated changes for the subsection
    * title: the updated title of the subsection for ${sectionName}
    * content: an array of the following two properties for the title. Each object in this array represent a strategy to represent the data
      1. format: The updated data visualization format to present data in each updated subsection. You can choose from "table", "paragraphs", "bullet points", "line chart", "bar chart" or "pie chart".
      2. instruction: The detailed description of the updated data visualization format. Do not include detailed data values. Only the detailed schema and instructions of what the updated data visualization format should be.
    
  ## Default Outline of ${sectionName} section
  ${originalSectionOutline}

  ## The question-answer Pairs available and relevant to the section
  ${qaPairsPrompt}

  ## Company Overview:
  ${companyOverview}

  ## Output:
  `.trim();
  const adaptedOutline = await chatCompletionStructured(
    {
      name: "refineOutline",
      zod: {
        schema: AdaptOutlineSchema,
        name: "AdaptOutlineSchema",
      },
      attribution,
    },
    {
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
      ],
      temperature: 0,
    },
  );
  return adaptedOutline.data.map((ol) => ({
    title: ol.subsectionName,
    content: ol.content,
  }));
}
