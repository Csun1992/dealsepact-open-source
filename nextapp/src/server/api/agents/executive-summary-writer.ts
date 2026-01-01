import {
  type AICallAttribution,
  chatCompletionLogged,
} from "../ai-calls/ai-call-utils";
import { type z } from "zod";
import { prisma } from "~/server/db";
import { type QnAPair } from "~/server/api/types/ai-qa.types";
import { formatFinalAnswer } from "../ai-qa";
import type {
  GenDocSectionChartFieldSchema,
  GenDocSectionSourceFieldSchema,
} from "~/lib/types/gen-doc-section";

export default async function executiveSummaryWriter(
  attribution: AICallAttribution,
  companyDescription: string,
  todayDate: string,
  narrative: string,
  qAndAs: QnAPair[],
): Promise<{
  markdown: string;
  sources: z.infer<typeof GenDocSectionSourceFieldSchema>;
  charts: z.infer<typeof GenDocSectionChartFieldSchema>;
} | null> {
  const projectId = attribution.project.id;
  const projectSections = await prisma.genDocSection.findMany({
    where: { project_id: projectId },
    select: {
      title: true,
      markdown_content: true,
    },
  });
  if (projectSections.length === 0) {
    throw new Error("Executive Summary Should be written after other sections");
  }

  const otherSectionContent = projectSections.reduce((content, section) => {
    const sectionString = `### Section Name: ${section.title}
    - Section Content: ${section.markdown_content}
    `.trim();

    content += sectionString;
    return content;
  }, "");

  const executiveSummaryPrompt = `
  You are an experienced investment banker and writer working on an M&A deal. You are asked to write the Executive Summary section of the Confidential Information Memorandum (CIM).
  Other sections of the CIM have already been written and you have access to them. Write an executive summary based on 
  1. The company description
  2. The narrative that the customer indicates. 
  3. Contents of other section: The contents of other sections are in the markdown format with placeholders for plots or tables. Ignore those placeholders and focus on the text content of the other sections.
  

  ## Company Description: 
  ${companyDescription}

  ## Narrative required by the customer:
  ${narrative}

  ## Contents of other sections:
  ${otherSectionContent}

  ## The following question-answer pairs may be relevant to writing this section according to your managing director.

  ${qAndAs
    .map(
      ({ answer, sourceID }) => `
  ### Source ID: ${sourceID}

  #### Question:
  ${answer.rephrasedQuestion}

  #### Answer:
  ${formatFinalAnswer(answer)}
  `,
    )
    .join("\n")
    .trim()}

  ## Today is ${todayDate}. Write the document based on the timestamps of the data. For example if the data is after today's date, then use words like 'projected', or future tense etc.
If it is before today's date, then use words such as 'historical' or past tense

## Steps to follow are 
  * Write the section based on the narrative and portrait a positve outlook on the company
  * Try to incorporate as much as the data in the question and answer pairs and the presentation strategy. But you can disregard the data if it does not offer positive outlook on the business or is not relevant
  * For the data presented in the presentation strategy, think about the best spot in the section to put the tables or plots. 
  * For the part of writing where you will use the question and answers in a sentence, include citation in the '<sup>[sourceID][sourceID]</sup>' format right after the sentence. 
  * Each 'sourceID' in the citation correspond each sourceID of the qualitative answer and quantitative data you used in that sentence. 
  * Example of citation format for a sentence with sources 3 and 7 is 'The company's manager is projecting the revenue to double in the next year<sup>[3][7]</sup>'
  
### Output format:
- The Markdown formatted Executive Summary section of CIM.
- Write with extreme clarity and focus on the positive aspects of the business.
`;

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
          content: executiveSummaryPrompt,
        },
      ],
      temperature: 0.1,
    },
  );
  const markdown = result.choices[0]?.message.content
    ?.replace(/^\s*```(?:markdown)?/, "")
    .replace(/```\s*$/, "");
  if (markdown == null) {
    throw new Error("No markdown returned");
  }

  const sources = qAndAs.map((item) => ({
    sourceID: item.sourceID,
    fileId: item.answer.source.fileId,
    pageNum: item.answer.source.pageNumber ?? undefined,
  }));
  return { sources, markdown, charts: [] };
}
