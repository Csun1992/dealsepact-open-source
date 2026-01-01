import { prisma } from "~/server/db";
import PgBossJobConfig, { sendJob } from "~/server/pg-boss/job-config";

const QUESTION_KEYS = [
  "last-year-revenue",
  "2nd-last-year-revenue",
  "3nd-last-year-revenue",
  "last-year-adjusted-ebitda",
  "2nd-last-year-adjusted-ebitda",
  "3rd-last-year-adjusted-ebitda",
  "last-year-net-income",
  "2nd-last-year-net-income",
  "3rd-last-year-net-income",
  "product-service-categories-revenue-breakdown",
  "product-service-revenue-breakdown",
  "revenue-by-channel",
];
const PROJECT_ID = 22;

export default async function main() {
  const project = await prisma.project.findUniqueOrThrow({
    where: { id: PROJECT_ID },
  });

  await Promise.all(
    QUESTION_KEYS.map(async (questionKey) => {
      const id = await sendJob(
        PgBossJobConfig.CACHE_QUESTION_ANSWER,
        {
          projectId: project.id,
          questionKey,
        },
        project,
      );
      console.log(
        `created job ${id} in queue ${PgBossJobConfig.CACHE_QUESTION_ANSWER.name}`,
      );
    }),
  );
}
