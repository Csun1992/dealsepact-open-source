import {
  getFormattedDateStringForPrompts,
  type AICallAttribution,
  chatCompletionLogged,
  chatCompletionStructured,
} from "~/server/api/ai-calls/ai-call-utils";
import { z } from "zod";
import { type ChartWithPlaceholdersSchema } from "~/lib/types/agent";
import {
  type GenDocSectionChartFieldSchema,
  type GenDocSectionSourceFieldSchema,
} from "~/lib/types/gen-doc-section";
import { formatFinalAnswer } from "../ai-qa";
import Logger from "~/server/utils/logger";
import { retrieveAllAnswers } from "./agent-utils/writer-agent-utils";
import outlierDetect from "./outlier-detection-agent";
import { createPlot } from "./create-plot-agent";
import { createTable } from "./create-table-agent";
import {
  isChartOrTableFormat,
  type SubsectionContent,
  type SectionGenerationOutline,
  FormatSchema,
} from "~/lib/types/default-outline";
import { concurrentThrowOnAnyFailure, safeParseInt } from "~/lib/utils/utils";
import type { QnAPair } from "../types/ai-qa.types";
import { convertToPaddedMarkdownTable } from "~/lib/utils/workbook";
import MapUtil from "~/lib/utils/map-util";
import { notNull, zip } from "~/lib/utils/array-util";
import { type GenDocSectionStructuredContentSchema } from "~/lib/types/gen-doc-section";
import { createFinancialOverviewTable } from "./financial-overview-writer";
import { getProjectMetadata } from "../routers/project-metadata/project-metadata-router";
import { MetadataKey } from "~/lib/types/project-metadata/types";

export function stripHtmlTableTags(input: string): string {
  // This regex matches:
  // - Optional whitespace (\s*) before the <table> tag.
  // - The <table> tag with optional attributes.
  // - Any characters (including newlines) in a non-greedy way until the closing </table> tag.
  // - Optional whitespace (\s*) after the </table> tag.
  const regex = /\s*<table\b[^>]*>[\s\S]*?<\/table>\s*/gi;
  return input.replace(regex, "\n");
}

function removeMarkdownTablesFromMarkdown(markdown: string) {
  return markdown
    .replace(/^\s*```(?:markdown)?/, "")
    .replace(/```\s*$/, "")
    .split("\n")
    .filter(
      (line) =>
        !/^\|.*\|$/.test(line) && // Matches table rows like | column1 | column2 |
        !/^[-| ]+$/.test(line), // Matches table headers like |---|---|
    )
    .join("\n");
}

function replaceTablePlaceholdersWithMarkdownTables(
  markdown: string,
  chartsWithPlaceholders: z.infer<typeof ChartWithPlaceholdersSchema>[],
) {
  return markdown.replace(
    /\s*<chart>(.*?)<\/chart>\s*/gs,
    (match, placeholderId: string) => {
      const chart = chartsWithPlaceholders.find((c) =>
        c.placeholder.includes(placeholderId),
      );
      if (!chart) {
        return match;
      }
      if (chart.plotType === "table-v2") {
        const tableMarkdown = convertToPaddedMarkdownTable(chart.rows);
        return `

${tableMarkdown}
${chart.sourceIds.map((sourceID) => `<sup>[${sourceID}]</sup>`).join("")}

`;
      }
      return match;
    },
  );
}

async function getUpdatedContentWithChart(
  attribution: AICallAttribution,
  content: SubsectionContent,
  qAndAs: QnAPair[],
  companyDescription: string,
  placeholder: string,
  sourcesMap: Map<string, number>,
): Promise<SubsectionContent> {
  try {
    let tableResponse;
    if (content.format === "table") {
      if (content.documentTypeReference) {
        tableResponse = await createFinancialOverviewTable(
          attribution,
          content,
          companyDescription,
          content.documentTypeReference,
          sourcesMap,
        );
        if (tableResponse == null) {
          tableResponse = await createTable(
            attribution,
            qAndAs,
            content,
            companyDescription,
          );
        }
      } else {
        tableResponse = await createTable(
          attribution,
          qAndAs,
          content,
          companyDescription,
        );
      }
      if (tableResponse == null) {
        return content;
      }
      return { ...content, chart: { ...tableResponse, placeholder } };
    } else if (
      ["line chart", "bar chart", "pie chart"].includes(content.format)
    ) {
      const chart = await createPlot(
        attribution,
        qAndAs,
        content,
        companyDescription,
      );
      if (chart == null) {
        return content;
      }
      return { ...content, chart: { ...chart, placeholder } };
    }
  } catch (error) {
    Logger.error("writer-agent-outline-exception-in-chart-creation", {
      error,
      data: { content },
    });
  }
  return content;
}

async function getOutlineWithCharts(
  attribution: AICallAttribution,
  outline: SectionGenerationOutline,
  qAndAs: QnAPair[],
  companyDescription: string,
  sourcesMap: Map<string, number>,
) {
  let placeholderNum = 1;
  const results = await concurrentThrowOnAnyFailure(
    4,
    outline
      .map((subsection, subsectionIdx) =>
        subsection.content.map((content, contentIdx) => ({
          subsectionIdx,
          contentIdx,
          content,
        })),
      )
      .flat()
      .map(({ subsectionIdx, contentIdx, content }) => async () => {
        const updatedContent = await getUpdatedContentWithChart(
          attribution,
          content,
          qAndAs,
          companyDescription,
          `<chart>placeholder-${placeholderNum++}</chart>`,
          sourcesMap,
        );
        return {
          updatedContent,
          subsectionIdx,
          contentIdx,
        };
      }),
  );

  const resultsBySubsection = MapUtil.groupBy(results, (r) => r.subsectionIdx);
  return outline.map((subsection, subsectionIdx) => {
    const subsectionResults = resultsBySubsection.get(subsectionIdx) ?? [];
    const contents = subsection.content.map((c, contentIdx) => {
      const match = subsectionResults.find(
        (result) => result.contentIdx === contentIdx,
      );

      if (match == null) {
        return c;
      }

      return match.updatedContent;
    });
    return {
      ...subsection,
      content: contents,
    };
  });
}

function filterOutlineRemovingChartSectionsWithoutCharts(
  outline: Awaited<ReturnType<typeof getOutlineWithCharts>>,
) {
  return outline
    .map((subsection) => {
      const contentWithoutMissingCharts = subsection.content.filter(
        (content) =>
          !(isChartOrTableFormat(content.format) && content.chart == null),
      );
      return {
        ...subsection,
        content: contentWithoutMissingCharts,
      };
    })
    .filter((subsection) => subsection.content.length > 0);
}

export default async function writeCimUsingOutline(
  attribution: AICallAttribution,
  sectionType: string,
  outline: SectionGenerationOutline,
): Promise<{
  markdown: string;
  sources: z.infer<typeof GenDocSectionSourceFieldSchema>;
  charts?: z.infer<typeof GenDocSectionChartFieldSchema>;
  structuredContent: z.infer<typeof GenDocSectionStructuredContentSchema>;
} | null> {
  console.log(
    "writeCimUsingOutline using COT UUID",
    attribution.chainOfThoughtUUID,
  );
  const companyDescription =
    (await getProjectMetadata(attribution.project, MetadataKey.SUMMARY)) ?? "";

  const projectId = attribution.project.id;
  const cachedAnswers = await retrieveAllAnswers(
    attribution.user,
    projectId,
    sectionType,
  );

  const hasOnlyContentConstants = outline.every((subsection) =>
    subsection.content.every((content) => content.instructionAsContentConstant),
  );
  if (cachedAnswers.length === 0 && !hasOnlyContentConstants) {
    Logger.error("cim-writer-no-answers", {
      data: {
        userId: attribution.user.id,
        projectId: attribution.project.id,
        chainOfThoughtUUID: attribution.chainOfThoughtUUID ?? null,
        sectionType,
      },
    });
    return null;
  }

  const sourcesMap = new Map<string, number>();
  let sourceIdCounter = 0;
  const qAndAs = cachedAnswers
    .filter((answer) => answer.value != null)
    .map((answer) => {
      const filePageNumPairStr = `${answer.value.source.fileId}-${answer.value.source.pageNumber}`;
      if (!sourcesMap.has(filePageNumPairStr)) {
        sourcesMap.set(filePageNumPairStr, ++sourceIdCounter);
      }
      return {
        answer: answer.value,
        question: answer.rephrased_question,
        sourceID: sourcesMap.get(filePageNumPairStr)!,
      };
    });
  if (qAndAs.length === 0 && cachedAnswers.length !== 0) {
    Logger.error("qAndAs-get-empty-list", {
      data: { projectId: attribution.project.id, sectionType },
    });
  }

  let outlierCalloutPrompt = "";
  if (!hasOnlyContentConstants) {
    const outlierCallout = await outlierDetect(attribution, qAndAs);
    if (outlierCallout?.isOutlierDetected) {
      outlierCalloutPrompt = `\n## In the writing, include the callout about the data by your managing director in the appropriate subsetction:
    ${outlierCallout.outliers}\n`;
    }
  }

  const outlineWithMaybeMissingCharts = await getOutlineWithCharts(
    attribution,
    outline,
    qAndAs,
    companyDescription,
    sourcesMap,
  );
  const outlineWithCharts = filterOutlineRemovingChartSectionsWithoutCharts(
    outlineWithMaybeMissingCharts,
  );
  const chartsWithPlaceholders = outlineWithCharts
    .map((subsection) => subsection.content)
    .flat()
    .map((content) => content.chart)
    .filter(notNull);
  const sources = Array.from(sourcesMap.entries()).map(
    ([filePageNumStr, sourceID]) => {
      const [fileId, pageNum] = filePageNumStr.split("-").map(safeParseInt);
      if (fileId == null) {
        throw new Error("File ID should not be null");
      }
      return { fileId, pageNum: pageNum ?? undefined, sourceID };
    },
  );
  let outlineNeedsContentWritten = false;
  const exactOutlineTemplate = `
# ${sectionType}

${outlineWithCharts
  .map((subsection) =>
    `${
      subsection.title == null
        ? ""
        : `
## ${subsection.title}`
    }
${subsection.content
  .map((content) => {
    if (content.chart != null) {
      return content.chart.placeholder;
    }
    if (content.instructionAsContentConstant) {
      return content.instruction;
    }
    outlineNeedsContentWritten = true;
    return `
<REPLACE ME>
Format: ${content.format}
Instructions: ${content.instruction}
</REPLACE ME>
`.trim();
  })
  .join("\n\n")}
`.trim(),
  )
  .join("\n\n")}
`.trim();

  if (!outlineNeedsContentWritten) {
    const markdown = replaceTablePlaceholdersWithMarkdownTables(
      exactOutlineTemplate,
      chartsWithPlaceholders,
    );
    return {
      sources,
      markdown,
      charts: chartsWithPlaceholders,
      structuredContent: outlineWithCharts.map((subsection) => ({
        title: subsection.title,
        contents: subsection.content.map((content) => ({
          format: content.format,
          chart: content.chart,
          content: content.instructionAsContentConstant
            ? content.instruction
            : content.chart!.placeholder,
        })),
      })),
    };
  }

  const todayDate = getFormattedDateStringForPrompts();
  const sectionPrompt = `
You are an experienced investment banker and writer working on an M&A deal. You are asked to write the ${sectionType} of the Confidential Information Memorandum (CIM).

## The company description is given by: ${companyDescription}

## The following question-answer pairs may be relevant to writing this section according to your managing director.
**Question-answer pair of the business together with their source IDs**

${qAndAs
  .map(
    ({ answer, sourceID }) => `
#### Source ID: ${sourceID}

#### Question:
${answer.rephrasedQuestion}

#### Answer:
${formatFinalAnswer(answer)}
`,
  )
  .join("\n")
  .trim()}

${outlierCalloutPrompt}

## Today is ${todayDate}. Write the document based on the timestamps of the data. For example if the data is after today's date, then use words like 'projected', or future tense etc.
If it is before today's date, then use words such as 'historical' or past tense

## Steps to follow are:
  * Follow the exact outline mentioned below, only replacing the <REPLACE ME> tags and content within it.
  * Do not modify anything outside of the <REPLACE ME> tags
  * This document is meant to help sell the company to prospective buyers.
  * Everything you write should portray a positive outlook on the company.
  * Do not make up facts, every fact you state should have a matching 'sourceID'
  * For the part of writing where you will use the qualitative answers or quantitative data in a sentence, include citation in the '<sup>[sourceID][sourceID]</sup>' format right after the sentence. 
  * Each 'sourceID' in the citation correspond each sourceID of the qualitative answer and quantitative data you used in that sentence. 
  * Example of citation format for a sentence with sources 3 and 7 is 'The company's manager is projecting the revenue to double in the next year<sup>[3][7]</sup>'
  * Disregard the data if one of the following condition is true
    - it does not offer positive outlook on the business 
    - The dataset is duplicated with other dataset in the tables or plots if available.


## Exact Template To Fill:
\`\`\`
${exactOutlineTemplate}
\`\`\`
For subsections with the "paragraphs" format, provide multiple well-structured paragraphs that go into detailed explanations of the requested information. Ensure the content is comprehensive, insightful, and well-organized, avoiding overly brief or generic descriptions.

## Writing Style Guidelines & Notes
* Dollar Values and Number Formatting
  - Format all **dollar amounts** with comma separators, rounded to the nearest integer (e.g., "$1983458.97" -> "$1,983,459").
  - For other numbers such as percentage etc, format to two decimal points (e.g., "45.87134%" -> "45.87%")
* Audience
  - This section is for sophisticated business professionals interested in acquiring the company.
* Scope
  - You are writing only one section of a CIM. Other sections will address different topics.
  - Focus exclusively on the core subject matter of this section.
* Structure & Clarity
  - Use subheadings for different subsections.
  - Write with extreme clarity and conciseness.
  - Highlight positive business aspects.
* Style
  - Avoid fluff, filler, and adverbs.
  - Get straight to the content; every word should add value.
* Instructions
  - Do not include introductory or concluding summaries.
  - Only provide the markdown for the content of this section.
  - Only modify content within and including <REPLACE ME> tags of the provided outline. If there are no <REPLACE ME> tags, make no modifications.
  - There should be no <REPLACE ME> tags in your output.
`.trim();
  const result = await chatCompletionLogged(
    {
      name: "cimMarkdownWriting",
      attribution,
    },
    {
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: sectionPrompt,
        },
      ],
      temperature: 0,
    },
  );
  const markdownWithPlaceholders = result.choices[0]?.message.content;
  if (markdownWithPlaceholders == null) {
    throw new Error("No markdown returned");
  }

  const structuredResultRaw = await chatCompletionStructured(
    {
      name: "cimWritingStructuring",
      zod: {
        name: "cimSectionStructured",
        schema: z.object({
          title: z.string(),
          subsections: z.array(
            z.object({
              title: z.string().or(z.null()),
              contents: z.array(
                z.object({
                  format: FormatSchema,
                  content: z.string(),
                }),
              ),
            }),
          ),
        }),
      },
      attribution,
    },
    {
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: sectionPrompt,
        },
        {
          role: "assistant",
          content: markdownWithPlaceholders,
        },
        {
          role: "user",
          content: `
Now convert your writing into structured JSON. Only change the <REPLACE ME> tags like you've done before.

Here is the data you can use. It matches the structure you wrote. Only modify the strings inside of the <REPLACE ME> tags.

${JSON.stringify(
  {
    title: sectionType,
    subsections: outlineWithCharts.map((subsection) => ({
      title: subsection.title,
      contents: subsection.content.map((content) => {
        let contentString: string;
        if (content.chart?.placeholder) {
          contentString = content.chart?.placeholder;
        } else if (content.instructionAsContentConstant) {
          contentString = content.instruction;
        } else {
          contentString = "<REPLACE ME>Add the content you wrote</REPLACE ME>";
        }
        return {
          format: content.format,
          content: contentString,
        };
      }),
    })),
  },
  null,
  2,
)}

Notes:
- Copy the JSON structure exactly as provided, and ONLY replace content within the <REPLACE ME> tags.
`.trim(),
        },
      ],
      temperature: 0,
    },
  );

  const structuredContent = zip(
    outlineWithCharts,
    structuredResultRaw.subsections,
  ).map(([subsectionWithCharts, aiStructuredSubsection]) => ({
    title: aiStructuredSubsection.title,
    contents: zip(
      subsectionWithCharts.content,
      aiStructuredSubsection.contents,
    ).map(([contentWithCharts, aiContent]) => ({
      format: contentWithCharts.format,
      chart: contentWithCharts.chart,
      content: aiContent.content,
    })),
  }));

  // Sometimes the AI will add both a markdown table AND a <chart> placeholder. We only want the chart placeholder as the source of truth.
  let markdown = removeMarkdownTablesFromMarkdown(markdownWithPlaceholders);
  markdown = stripHtmlTableTags(markdown);
  markdown = replaceTablePlaceholdersWithMarkdownTables(
    markdown,
    chartsWithPlaceholders,
  );
  return {
    sources,
    markdown,
    charts: chartsWithPlaceholders,
    structuredContent,
  };
}
