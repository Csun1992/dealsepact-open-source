import PgBoss from "pg-boss";
import { env } from "~/env";
import { z, type ZodTypeAny } from "zod";
import Logger from "~/server/utils/logger";
import uploadPostProcessingJob from "./jobs/job-upload-post-processing";
import cacheQuestionAnswerJob from "./jobs/job-cache-question-answer";
import { type PgBossJob } from "./jobs/job.types";
import outlineWriterGenerateSectionJob from "./jobs/job-outline-writer-generate-section";
import { prisma } from "../db";
import { type Project } from "@prisma/client";
import { runWithAsyncLocalStorageContext } from "../utils/async-local-storage";

const pgBossPromise = new Promise<PgBoss>((resolve) => {
  const boss = new PgBoss({
    connectionString: env.DATABASE_URL,
  });
  const init = async () => {
    await boss.start();
    for (const jobConfig of getAllJobConfigs()) {
      await boss.createQueue(jobConfig.name);
    }
  };
  void init().then(() => resolve(boss));
});

export async function getPgBossInstance() {
  return await pgBossPromise;
}

export async function startJobHandlers() {
  for (const jobConfig of getAllJobConfigs()) {
    await workJobsParallel(jobConfig);
  }
}

async function handleJob<T extends ZodTypeAny>(
  boss: PgBoss,
  jobConfig: PgBossJob<T>,
  job: PgBoss.Job<T>,
  jobDataUntyped: unknown,
) {
  let jobData: z.infer<T> | null = null;
  const jobStartTime = new Date();
  try {
    Logger.event(
      "pg-boss-job-run-start",
      {
        data: { jobName: jobConfig.name, jobData, jobId: job.id },
      },
      `Job ${job.name} (${job.id}) started`,
    );
    jobData = jobConfig.dataType.parse(jobDataUntyped);
    await jobConfig.handler(jobData, job);
    await boss.complete(jobConfig.name, job.id);
    Logger.event(
      "pg-boss-job-run-complete",
      {
        data: {
          jobName: jobConfig.name,
          jobId: job.id,
          durationMs: new Date().getTime() - jobStartTime.getTime(),
        },
      },
      `Job ${job.name} (${job.id}) complete`,
    );
    console.log(`Job ${jobConfig.name} ${job.id} completed`);
  } catch (error) {
    console.error(`Job ${jobConfig.name} ${job.id} failed`);
    await boss.fail(jobConfig.name, job.id);
    const jobAfterFail = await boss.getJobById(jobConfig.name, job.id);
    if (jobAfterFail?.state === "failed") {
      Logger.error(
        "pg-boss-worker-final-failure",
        {
          error,
          data: {
            jobName: jobConfig.name,
            jobData,
            jobId: job.id,
            durationMs: new Date().getTime() - jobStartTime.getTime(),
          },
        },
        `Job ${job.name} (${job.id}) final failure`,
      );
    } else {
      Logger.error(
        "pg-boss-worker-failure",
        {
          error,
          data: {
            jobName: jobConfig.name,
            jobData,
            jobId: job.id,
            durationMs: new Date().getTime() - jobStartTime.getTime(),
          },
        },
        `Job ${job.name} (${job.id}) non-final failure`,
      );
    }
  } finally {
    if (jobConfig.postCompletionHandler) {
      const postCompletionStartTime = new Date();
      try {
        Logger.event(
          "pg-boss-job-run-post-completion-start",
          {
            data: { jobName: jobConfig.name, jobData, jobId: job.id },
          },
          `Job ${job.name} (${job.id}) post completion starting`,
        );
        await jobConfig.postCompletionHandler(jobData);
        Logger.event(
          "pg-boss-job-run-post-completion-complete",
          {
            data: {
              jobName: jobConfig.name,
              jobData,
              jobId: job.id,
              durationMs:
                new Date().getTime() - postCompletionStartTime.getTime(),
            },
          },
          `Job ${job.name} (${job.id}) post completion complete`,
        );
      } catch (error) {
        Logger.error(
          "pg-boss-worker-post-completion-failure",
          {
            error,
            data: {
              jobData,
              jobId: job.id,
              durationMs:
                new Date().getTime() - postCompletionStartTime.getTime(),
            },
          },
          "pg-boss post-completion failure",
        );
      }
    }
  }
}

async function handleJobWithContext<T extends ZodTypeAny>(
  boss: PgBoss,
  jobConfig: PgBossJob<T>,
  job: PgBoss.Job<T>,
) {
  const { projectId, data } = jobDataSchema.parse(job.data);
  const { user, ...project } = await prisma.project.findUniqueOrThrow({
    where: { id: projectId },
    include: { user: true },
  });
  const context = { user, project };
  await runWithAsyncLocalStorageContext(context, async () => {
    await handleJob(boss, jobConfig, job, data);
  });
}

async function workJobsParallel<T extends ZodTypeAny>(jobConfig: PgBossJob<T>) {
  const boss = await getPgBossInstance();
  return await boss.work(
    jobConfig.name,
    jobConfig.workOptions,
    async (jobs: PgBoss.Job<T>[]) => {
      await Promise.allSettled(
        jobs.map(async (job) => {
          await handleJobWithContext(boss, jobConfig, job);
        }),
      );
    },
  );
}

const jobDataSchema = z.object({
  projectId: z.number(),
  data: z.unknown(),
});
export async function sendJob<T extends ZodTypeAny>(
  jobConfig: PgBossJob<T>,
  data: z.infer<T>,
  projectOrId: Project | number,
) {
  const projectId =
    typeof projectOrId === "number" ? projectOrId : projectOrId.id;
  const boss = await getPgBossInstance();
  const jobId = await boss.send({
    name: jobConfig.name,
    data: {
      projectId,
      data,
    },
    options: jobConfig.sendOptions,
  });
  console.log(`created job ${jobId} in queue ${jobConfig.name}`);
  return jobId;
}

const PgBossJobConfig = {
  UPLOAD_POST_PROCESSING: uploadPostProcessingJob,
  CACHE_QUESTION_ANSWER: cacheQuestionAnswerJob,
  OUTLINE_WRITER_GENERATE_SECTION: outlineWriterGenerateSectionJob,
} as const;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getAllJobConfigs(): PgBossJob<any>[] {
  return Object.values(PgBossJobConfig);
}

export default PgBossJobConfig;
