import { MetadataKey } from "~/lib/types/project-metadata/types";
import { getProjectMetadata } from "../project-metadata-router";
import {
  type AICallAttribution,
  chatCompletionLogged,
} from "~/server/api/ai-calls/ai-call-utils";
import { v4 } from "uuid";
import {
  type LazyLoadMetadataInput,
  type LazyLoadMetadataResult,
} from "./lazy-load";

export default async function getBusinessName({
  user,
  project,
  redaction,
}: LazyLoadMetadataInput<MetadataKey.BUSINESS_NAME>): Promise<
  LazyLoadMetadataResult<MetadataKey.BUSINESS_NAME>
> {
  const summary = await getProjectMetadata(project, MetadataKey.SUMMARY);
  if (summary == null) {
    return { status: "failure" };
  }

  const attribution: AICallAttribution = {
    project: project,
    user,
    chainOfThoughtUUID: v4(),
  };

  const systemPrompt = redaction
    ? "You are given a summary of a business. Based on the information in that summary, identify the type of business (for example, a consulting agency, restaurant, software company, etc.). Then write a concise sentence with less than 10 words describing that type of business in a discreet way. This sentence should be suitable for use on a cover page of a confidential document in place of the business’s actual name, and it will contain one or two positive marketing words to describe what make this business stand out."
    : "Extract only the business name from the given summary. Output the name exactly as written, with no extra words or formatting.";

  const assistantPrompt = redaction
    ? "Reliable premium roofing provider for residential and commercial clients"
    : "Summit Roofing Solutions";
  const response = await chatCompletionLogged(
    {
      name: "getBusinessName",
      attribution,
    },
    {
      model: "gpt-4o-mini",
      temperature: 0,
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content:
            "What is the business name in this summary?\n\nSummit Roofing Solutions is a Colorado-based roofing company specializing in durable, high-quality roofing services for residential and commercial properties. They offer a full range of solutions, including roof installation, repairs, replacements, and inspections, using top-tier materials suited for Colorado’s harsh weather conditions. Their process includes detailed assessments, customized recommendations, and expert craftsmanship to ensure long-lasting results. Summit Roofing Solutions provides flexible service options, from one-time repairs to ongoing maintenance plans, catering to different client needs. The company prioritizes affordability and reliability, making it a trusted choice for homeowners and businesses seeking expert roofing services without the overhead of in-house maintenance teams.",
        },
        {
          role: "assistant",
          content: assistantPrompt,
        },
        {
          role: "user",
          content: `What is the business name in this summary?\n\n${summary}`,
        },
      ],
    },
  );

  const bizName = response.choices?.[0]?.message?.content?.trim();
  if (bizName == null) {
    return { status: "failure" };
  }

  return { status: "success", result: bizName, attribution };
}
