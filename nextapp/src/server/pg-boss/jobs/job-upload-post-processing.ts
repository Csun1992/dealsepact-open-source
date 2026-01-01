import { z } from "zod";
import { type PgBossJob } from "./job.types";
import { downloadFileFromSharePoint } from "~/server/3p/microsoft";
import { prisma } from "~/server/db";
import { type AICallAttribution } from "~/server/api/ai-calls/ai-call-utils";
import { v4 } from "uuid";
import { fileUploadPostProcessing } from "~/server/api/routers/files";
import Logger from "~/server/utils/logger";
import PgBossJobConfig, { sendJob } from "../job-config";
import getQuestions from "~/server/api/questions";
import { AdvisoryLockType, withPsqlAdvisoryLock } from "~/lib/utils/lock-utils";
import { getNumberOfJobsForProject } from "./job-utils";
import summarizeBusinessFromWebsite, {
  crawlWebsite,
  createFilesFromWebsiteImages,
  createWebsiteFileRecords,
} from "~/server/api/scraper/webScrape";
import { getUserSetting } from "~/server/api/routers/user-setting/user-setting-router";
import { UserSettingKey } from "~/lib/types/user-setting/types";
import { OUTLINE_KEY } from "~/lib/types/default-outline";

const JobDataSchema = z
  .object({
    fileId: z.number(),
    projectId: z.number(),
    websiteMarkdown: z.string().optional(),
  })
  .or(
    z.object({
      task: z.literal("initiateWebScraping"),
      projectId: z.number(),
    }),
  );

async function _getProjectState(projectId: number) {
  const project = await prisma.project.findUniqueOrThrow({
    where: { id: projectId },
  });
  return project.state;
}

async function _postIndexingJobCompletionHandler(
  jobData: z.infer<typeof JobDataSchema>,
) {
  if ("task" in jobData && jobData.task === "initiateWebScraping") {
    return;
  }
  const { projectId } = jobData;

  const numIndexingJobs = await getNumberOfJobsForProject(
    projectId,
    PgBossJobConfig.UPLOAD_POST_PROCESSING,
  );

  if (
    numIndexingJobs === 0 &&
    (await _getProjectState(projectId)) === "INDEXING"
  ) {
    await withPsqlAdvisoryLock(
      AdvisoryLockType.PROJECT,
      projectId,
      async () => {
        if ((await _getProjectState(projectId)) !== "INDEXING") {
          return;
        }
        const project = await prisma.project.findUniqueOrThrow({
          where: { id: projectId },
        });
        const outlineName =
          (await getUserSetting(
            project.user_id,
            UserSettingKey.OUTLINE_NAME,
          )) ?? OUTLINE_KEY.DEFAULT;
        const questionsNeedCaching = getQuestions(outlineName).filter(
          (q) => q.uncachedEvaluator == null,
        );
        await Promise.all(
          questionsNeedCaching.map(async (item) => {
            await sendJob(
              PgBossJobConfig.CACHE_QUESTION_ANSWER,
              {
                projectId: projectId,
                questionKey: item.questionKey,
              },
              projectId,
            );
          }),
        );

        await prisma.project.update({
          where: {
            id: projectId,
          },
          data: {
            state: "QUESTION_ANSWER_CACHING",
          },
        });
        Logger.event("post-processing-file-indexing-complete", {
          projectId,
        });
      },
    );
  }
  return;
}

async function _kickoffProjectWebProcessing(projectId: number) {
  const { user, ...project } = await prisma.project.findUniqueOrThrow({
    where: { id: projectId },
    include: { user: true },
  });
  const attribution = {
    user,
    project,
    chainOfThoughtUUID: v4(),
  };

  const WEBSITE_DEPTH_TO_CRAWL = 1;
  const MAX_PAGES_TO_CRWAL = 12;
  const crawlResult = await crawlWebsite(
    attribution,
    project.website_url,
    WEBSITE_DEPTH_TO_CRAWL,
    MAX_PAGES_TO_CRWAL,
  );
  await createFilesFromWebsiteImages(attribution, crawlResult);
  const webPageMarkdownWithIdArr = await createWebsiteFileRecords(
    attribution,
    project.website_url,
    crawlResult,
    project,
  );
  void webPageMarkdownWithIdArr.map(async (webPageMarkdownWithId) => {
    try {
      const { markdown, webPageFileId } = webPageMarkdownWithId;
      await sendJob(
        PgBossJobConfig.UPLOAD_POST_PROCESSING,
        {
          fileId: webPageFileId,
          projectId: project.id,
          websiteMarkdown: markdown,
        },
        project,
      );
    } catch (err) {
      console.error("Error creating webpage indexing job:", err);
    }
  });

  const redaction = await getUserSetting(user, UserSettingKey.REDACTION);

  await summarizeBusinessFromWebsite(
    attribution,
    crawlResult,
    redaction ?? false,
  );
}
async function kickoffProjectWebProcessing(projectId: number) {
  try {
    await _kickoffProjectWebProcessing(projectId);
  } catch (error) {
    Logger.error("web-processing-failure", { error, data: { projectId } });
    throw error;
  }
}

const uploadPostProcessingJob: PgBossJob<typeof JobDataSchema> = {
  name: "upload-post-processing",
  dataType: JobDataSchema,
  workOptions: { batchSize: 2, pollingIntervalSeconds: 5 },
  sendOptions: {
    expireInMinutes: 10,
  },
  handler: async (jobData, job) => {
    if ("task" in jobData) {
      await kickoffProjectWebProcessing(jobData.projectId);
      return;
    }
    const { fileId, websiteMarkdown } = jobData;
    const { project, ...file } = await prisma.file.findUniqueOrThrow({
      where: { id: fileId },
      include: { project: true },
    });
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: project.user_id },
    });
    const attribution: AICallAttribution = {
      project,
      user,
      chainOfThoughtUUID: v4(),
    };
    console.log(
      "UPLOAD_POST_PROCESSING handler got job",
      job,
      "for project",
      project.id,
      "for file",
      file.name,
    );
    await prisma.file.update({
      where: { id: file.id },
      data: { chain_of_thought_uuid: attribution.chainOfThoughtUUID },
    });

    let binaryData: Buffer;
    if (websiteMarkdown == null) {
      binaryData = await downloadFileFromSharePoint(file.sharepoint_id);
    } else {
      binaryData = Buffer.from(websiteMarkdown);
    }
    await fileUploadPostProcessing({
      db: prisma,
      attribution,
      file,
      binaryData,
    });
  },
  postCompletionHandler: _postIndexingJobCompletionHandler,
};

export default uploadPostProcessingJob;
