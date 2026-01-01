import {
  type AICallAttribution,
  chatCompletionLogged,
  getFireCrawlerClient,
} from "../ai-calls/ai-call-utils";
import { prisma } from "~/server/db";
import { z } from "zod";
import type { Folder, Project } from "@prisma/client";
import {
  getOrCreateRootFolder,
  DocumentTextTypes,
  upsertDirectoriesToPath,
  uploadFile,
} from "~/server/api/routers/files";
import { notNull } from "~/lib/utils/array-util";
import Logger from "~/server/utils/logger";
import {
  CrawlResultSingleURLResult,
  type CrawlResultType,
} from "~/lib/types/project-metadata/metadata/raw-website";
import { MetadataKey } from "~/lib/types/project-metadata/types";
import { setProjectMetadata } from "~/server/api/routers/project-metadata/project-metadata-router";
import axios from "axios";
import * as path from "path";
import { URL } from "url";
import { fileTypeFromBuffer } from "file-type";
import { MIME_TYPES } from "~/lib/utils/mime-types";

export const IMAGE_FOLDER_NAME_IN_SHAREPOINT = "imagesFromWebsite";

const IMAGE_FROM_WEBSITE_DOWNLOAD_CAP = 30;

function _formatCrawlResults(crawlResult: CrawlResultType): string {
  const regex = /https?:\/\/[^\s"]+/g;
  return crawlResult.data
    .map((page, index) => {
      return `
${index + 1}.
- Title: ${page.metadata.title}
- Markdown:
${page.markdown.replace(regex, "")}\n
`;
    })
    .join("\n");
}

export function safelyParseCrawlResultDiscardingInvalid(
  crawlResultJson: unknown,
) {
  const data = z
    .object({ data: z.array(z.unknown()) })
    .parse(crawlResultJson).data;
  const pages = data
    .map((urlResult) => {
      const parsed = CrawlResultSingleURLResult.safeParse(urlResult);

      if (parsed.success) {
        return parsed.data;
      } else {
        Logger.error("firecrawl-invalid-array-element", {
          data: {
            urlResult: JSON.stringify(urlResult),
            error: parsed.error.toString(),
          },
        });
        return null;
      }
    })
    .filter(notNull);
  return { data: pages };
}

export async function crawlWebsite(
  attribution: AICallAttribution,
  url: string,
  websiteDepthToCrawl: number,
  totalPagesToCrawl: number,
) {
  const app = getFireCrawlerClient();
  try {
    // Start the crawl with the specified URL
    const crawlResult = await app.crawlUrl(url, {
      allowExternalLinks: false,
      limit: totalPagesToCrawl,
      maxDepth: websiteDepthToCrawl,
      excludePaths: [
        "/admin/*",
        "/login/*",
        "/log-in/*",
        "/log_in/*",
        "/sign-in/*",
        "/sign_in/*",
        "/signup/*",
        "/sign-up/*",
        "/sign_up/*",
        "/register/*",
        "/user/*",
        "/account/*",
        "/profile/*",
        "/settings/*",
        "/dashboard/*",
        "/auth/*",
        "/authentication/*",
        "/session/*",
        "/cart/*",
        "/checkout/*",
        "/payment/*",
        "/order/*",
        "/orders/*",
        "/blog/*",
        "/blogs/*",
        "/help/*",
        "/support/*",
        "/privacy/*",
        "/terms/*",
        "/tos/*",
        "/contact/*",
        "/contact-us/*",
        "/404/*",
        "/error/*",
        "/maintenance/*",
        "/search/*",
        "/api/*",
        "/static/*",
        "/uploads/*",
      ],
      allowBackwardLinks: true,
      scrapeOptions: {
        onlyMainContent: false,
        formats: ["markdown"],
        excludeTags: ["#ad", "#footer"],
      },
    });
    if (!crawlResult.success) {
      throw new Error(`Failed to scrape: ${crawlResult.error}`);
    }
    const jsonString = JSON.stringify(crawlResult); // scrapeResponse is an object from fire crawler
    const crawlResultJson = JSON.parse(jsonString);
    const parsedCrawlResult =
      safelyParseCrawlResultDiscardingInvalid(crawlResultJson);
    if (parsedCrawlResult.data.length === 0) {
      throw new Error("No pages from the company's website are scraped!");
    }
    await setProjectMetadata(
      attribution,
      MetadataKey.RAW_WEBSITE,
      parsedCrawlResult,
    );
    return parsedCrawlResult;
  } catch (error) {
    console.log(error);
    throw error;
  }
}

export async function createWebsiteFileRecords(
  attribution: AICallAttribution,
  rootUrl: string,
  crawlResult: CrawlResultType,
  project: Project,
) {
  const { id: folderId } = await getOrCreateRootFolder(prisma, project);
  return await Promise.all(
    crawlResult.data.map(async (webPage) => {
      const {
        markdown,
        metadata: { title, sourceURL },
      } = webPage;
      let mime_type = DocumentTextTypes.WEBPAGE;
      if (sourceURL.trim() === rootUrl.trim()) {
        mime_type = DocumentTextTypes.ROOT_WEBPAGE;
      }
      const { id: webPageFileId } = await prisma.file.create({
        data: {
          name: sourceURL.trim(),
          mime_type: mime_type,
          size_bytes: 0,
          project_id: attribution.project.id,
          sharepoint_id: title ?? "",
          folder_id: folderId,
        },
      });
      return { webPageFileId, markdown };
    }),
  );
}

async function _redactWebsiteSummary(
  attribution: AICallAttribution,
  rawSummary: string,
) {
  const summaryPrompt = `You are a professional business writer that is working on a CIM (Confidential Information Memorandum). 
  You are given the summary for the business. But there are confidential information in the summary that need to be redacted. 
    ## The informatin that need to redacted are 
      * Name of the business
      * Exact location of the business
      * Exact product and services of the business
      * Any other information that can reveal the business identities like the owners names etc

    ## Instructions:
      * Replace the exact business name with "The business"
      * Only give the state and country of the business location
      * Abstract the exact product and services to product and service categories
    
    ## Example:
    #### Raw Summary of the business: "Louis Cafe is a local restaurant. It provides Double Bacon Wrapped Burger, Onion Rings, House brewed beer and Yum Yum Sandwich. It is located in 16024, SE Bell Rd, Seattle, WA, USA, 98052.
    Dan Louis and Sherry Louis started the cafe 25 years ago in 1995. It has been loved by locals and tourists alike."
    #### Redacted Summary: "The business is a local restaurant. Its product include Burgers, Onion Rings, Beers and Sandwichs. It is located in WA, USA. The owners started the business a long time ago. It has been loved by locals and tourists alike."
    
    * Explanation: The original summary contain information such as the name of the restaurant, the owners' names, the exact location and the time when the restaurants are started. These are info that can be used to easily identify the restaurant. So need to blurr out these details.


    ## Raw Summary of the Business:
    """
    ${rawSummary}
    """

    Redacted Summary:`;

  const response = await chatCompletionLogged(
    {
      name: "redactSummaryOfBusiness",
      attribution,
    },
    {
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: summaryPrompt,
        },
      ],
      temperature: 0,
    },
  );
  const content = response.choices[0]?.message?.content;
  if (content == null) {
    throw new Error("No company summary is generated");
  }
  return content;
}

export default async function summarizeBusinessFromWebsite(
  attribution: AICallAttribution,
  crawlResult: CrawlResultType,
  redaction: boolean,
) {
  const companyPagesContent = _formatCrawlResults(crawlResult);
  const summaryPrompt = `You are a professional business writer. Extract the most general information about the business based on the company webpages. The output will be used to write a CIM (Confidential Information Memorandum). 
    ## Input:
    For each company page, you will be given
    1. Title of the page
    2. The content of the page in HTML markdown

    ## Instructions:
    1. Provide most general background information about what the company is about and its key business models. Ensure the summary is clear and concise. 
    2. DO NOT go into details about the company. Keept the summary to 3 to 10 sentences long.
    2. Make sure the information is accurate. DO NOT invent facts beyond what you saw in the markdown that is provided to you below.
    3. Output only the information extraction. DO NOT add any explanation words or sentences.
    4. Neglect all the unimportant information and pages (such as admin etc) that you think are not related to the company's core business or CIM writing

    Company Page (in Markdown format):
    """
    ${companyPagesContent}
    """

    Summary:`;

  const response = await chatCompletionLogged(
    {
      name: "summarizeBusinessFromWebsite",
      attribution,
    },
    {
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: summaryPrompt,
        },
      ],
      temperature: 0,
    },
  );
  let content = response.choices[0]?.message?.content;
  if (content == null) {
    throw new Error("No company summary is generated");
  }
  if (redaction) {
    content = await _redactWebsiteSummary(attribution, content);
  }
  await setProjectMetadata(attribution, MetadataKey.SUMMARY, content);
}

function sanitizeAltText(altText: string, maxLength = 100): string {
  return altText
    .trim()
    .replace(/[^a-zA-Z0-9-_ ]/g, "") // Remove special characters
    .replace(/\s+/g, " ") // Remove extra space
    .substring(0, maxLength) // Limit filename length
    .toLowerCase(); // Convert to lowercase
}

export function extractImageUrls(
  markdown: string,
): { url: string; alt: string | undefined }[] {
  const imageRegex = /!\[(.*?)\]\((.*?)\)/g;
  const imageData: { url: string; alt: string | undefined }[] = [];
  let match: RegExpExecArray | null;

  while ((match = imageRegex.exec(markdown)) !== null) {
    if (match[2]) {
      imageData.push({
        url: match[2],
        alt: match[1]?.trim() ? sanitizeAltText(match[1]) : undefined,
      });
    }
  }
  return imageData;
}

async function downloadImageFromWebsiteToSharepoint(
  attribution: AICallAttribution,
  folder: Folder,
  imageData: { url: string; alt: string | undefined },
): Promise<void> {
  let imageBuffer: Buffer<ArrayBuffer>;
  let filename: string;
  let mimeType: string | undefined;
  if (/^data:image\/[a-zA-Z]+;base64,/.test(imageData.url)) {
    const base64Data = imageData.url.split(";base64,").pop();
    if (!base64Data) {
      Logger.error("image-url-only-contain-base64-alone", {
        data: { imageData },
      });
      return;
    }
    const regex = /^data:image\/([a-zA-Z]+);base64,/;
    const match = regex.exec(imageData.url);
    const extension = match?.[1];
    filename =
      (imageData.alt ?? `base64_image_${Date.now()}`) +
      (extension ? `.${extension}` : "");
    imageBuffer = Buffer.from(base64Data, "base64");
    mimeType = (await fileTypeFromBuffer(imageBuffer))?.mime;
  } else {
    const parsedUrl = new URL(imageData.url);
    filename = `${imageData.alt}_${path.basename(parsedUrl.pathname)}`;
    const response = await axios.get(imageData.url, {
      responseType: "arraybuffer",
    });
    imageBuffer = response.data;
    mimeType =
      response.headers["content-type"] ??
      (await fileTypeFromBuffer(imageBuffer))?.mime;
  }
  mimeType = (mimeType ?? "").trim();
  if (!Object.values(MIME_TYPES.IMAGE).includes(mimeType)) {
    console.log("Not a valid mime type");
    return;
  }
  await uploadFile(
    prisma,
    attribution.project,
    {
      name: filename,
      binaryData: imageBuffer,
      sizeBytes: imageBuffer.byteLength,
      mimeType: mimeType,
      folder,
    },
    {
      duplicateFilenameStrategy: "append-count",
      triggerPostProcessing: false,
    },
  );
}

export async function createFilesFromWebsiteImages(
  attribution: AICallAttribution,
  parsedCrawlResult: Awaited<ReturnType<typeof crawlWebsite>>,
) {
  const imageUrls = parsedCrawlResult.data
    .flatMap((webpage) => extractImageUrls(webpage.markdown))
    .slice(0, IMAGE_FROM_WEBSITE_DOWNLOAD_CAP);
  const rootFolder = await getOrCreateRootFolder(prisma, attribution.project);
  const imageFromWebFolderInSharepoint = await upsertDirectoriesToPath(
    prisma,
    attribution.project,
    rootFolder,
    [IMAGE_FOLDER_NAME_IN_SHAREPOINT],
  );
  console.log("IMAGE FOLDER,", imageFromWebFolderInSharepoint);
  await Promise.allSettled(
    imageUrls.map(async (imageUrl) => {
      await downloadImageFromWebsiteToSharepoint(
        attribution,
        imageFromWebFolderInSharepoint,
        imageUrl,
      );
    }),
  );
}
