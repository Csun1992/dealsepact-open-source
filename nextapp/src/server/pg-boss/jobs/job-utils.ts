import { z, type ZodTypeAny } from "zod";
import { prisma } from "~/server/db";
import { type PgBossJob } from "./job.types";

export async function getNumberOfJobsForProject<T extends ZodTypeAny>(
  projectId: number,
  jobConfig: PgBossJob<T>,
) {
  const numJobsQueryResult = await prisma.$queryRaw`
        SELECT
          (j.data->>'projectId')::INT AS project_id,
          SUM(CASE WHEN state IN ('failed', 'completed') THEN 0
          ELSE 1 END)::INT AS num_processing
        FROM pgboss.job j
          WHERE
            (j.data->>'projectId')::INT = ${projectId}
            AND name = ${jobConfig.name}
          GROUP BY 1
      `;
  const numJobsRows = z
    .array(z.object({ project_id: z.number(), num_processing: z.number() }))
    .parse(numJobsQueryResult);
  if (numJobsRows.length === 0) {
    return 0;
  }
  const numJobs = numJobsRows[0];
  if (numJobs == null) {
    throw new Error(
      `numJobs is null for the project ${projectId} looking up job ${jobConfig.name}`,
    );
  }

  return numJobs.num_processing;
}
