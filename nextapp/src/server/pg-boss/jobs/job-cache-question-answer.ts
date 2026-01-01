import { z } from "zod";
import { type PgBossJob } from "./job.types";
import Logger from "~/server/utils/logger";
import { type AICallAttribution } from "~/server/api/ai-calls/ai-call-utils";
import { v4 } from "uuid";
import { prisma } from "~/server/db";
import getAnswer from "~/server/api/cache-qa";
import { AdvisoryLockType, withPsqlAdvisoryLock } from "~/lib/utils/lock-utils";
import PgBossJobConfig, { sendJob } from "../job-config";
import { getNumberOfJobsForProject } from "./job-utils";
import { UserSettingKey } from "~/lib/types/user-setting/types";
import { getUserSetting } from "~/server/api/routers/user-setting/user-setting-router";
import { getDefaultOutline, OUTLINE_KEY } from "~/lib/types/default-outline";
import getQuestions from "~/server/api/questions";

async function _postCachingJobCompletionHandler(
  jobData: z.infer<typeof jobDataSchema>,
) {
  const { projectId } = jobData;
  await prisma.project.findUniqueOrThrow({
    where: { id: projectId },
  });

  const numQaCachingJobs = await getNumberOfJobsForProject(
    projectId,
    PgBossJobConfig.CACHE_QUESTION_ANSWER,
  );
  if (numQaCachingJobs > 0) {
    return;
  }

  await withPsqlAdvisoryLock(AdvisoryLockType.PROJECT, projectId, async () => {
    const project = await prisma.project.findUniqueOrThrow({
      where: { id: projectId },
    });
    if (project.state === "WRITING") {
      return;
    }
    const outlineKey = await getUserSetting(
      project.user_id,
      UserSettingKey.OUTLINE_NAME,
    );
    const redaction = await getUserSetting(
      project.user_id,
      UserSettingKey.REDACTION,
    );
    const outline = getDefaultOutline(
      redaction ?? false,
      outlineKey ?? OUTLINE_KEY.DEFAULT,
    );
    await Promise.all(
      Object.keys(outline).map(
        async (sectionType) =>
          await sendJob(
            PgBossJobConfig.OUTLINE_WRITER_GENERATE_SECTION,
            {
              projectId: project.id,
              sectionType,
            },
            project,
          ),
      ),
    );
    await prisma.project.update({
      where: {
        id: projectId,
      },
      data: {
        state: "WRITING",
      },
    });
    Logger.event("post-processing-qa-caching-complete", {
      projectId,
    });
  });
}

const jobDataSchema = z.object({
  projectId: z.number(),
  questionKey: z.string(),
});

const cacheQuestionAnswerJob: PgBossJob<typeof jobDataSchema> = {
  name: "cache-question-answer",
  dataType: jobDataSchema,
  workOptions: { batchSize: 2, pollingIntervalSeconds: 5 },
  sendOptions: {
    expireInMinutes: 5,
  },
  handler: async (jobData, job) => {
    const { projectId, questionKey } = jobData;
    console.log(
      "CACHE_QUESTION_ANSWER handler got job",
      job,
      "for project",
      projectId,
      "for question",
      questionKey,
    );

    const project = await prisma.project.findUniqueOrThrow({
      where: { id: projectId },
    });
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: project.user_id },
    });
    const attribution: AICallAttribution = {
      project,
      user,
      chainOfThoughtUUID: v4(),
    };
    const outlineName =
      (await getUserSetting(project.user_id, UserSettingKey.OUTLINE_NAME)) ??
      OUTLINE_KEY.DEFAULT;

    const question = getQuestions(outlineName).find(
      (item) => item.questionKey === questionKey,
    );
    if (question == null) {
      throw new Error(`Question key ${questionKey} not found`);
    }
    Logger.event("cache-qa-job-runner", {
      projectId: project.id,
      chainOfThoughtUUID: attribution.chainOfThoughtUUID ?? null,
      userId: user.id,
      questionKey,
    });
    const beforeAnswerTime = new Date();
    await getAnswer(attribution, question);
    Logger.event("cache-qa-job-runner-completed", {
      projectId: project.id,
      chainOfThoughtUUID: attribution.chainOfThoughtUUID ?? null,
      userId: user.id,
      questionKey,
      duration: new Date().getTime() - beforeAnswerTime.getTime(),
    });
  },
  postCompletionHandler: _postCachingJobCompletionHandler,
};

export default cacheQuestionAnswerJob;
