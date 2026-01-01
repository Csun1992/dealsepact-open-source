import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../../trpc";
import PgBossJobConfig, { sendJob } from "~/server/pg-boss/job-config";

export const projectRouter = createTRPCRouter({
  finishUploadingFiles: protectedProcedure
    .input(z.object({ projectId: z.number() }))
    .mutation(async ({ ctx, input: { projectId } }) => {
      await ctx.db.$transaction(async (tx) => {
        const project = await tx.project.findUniqueOrThrow({
          where: { id: projectId, user_id: ctx.session.user.id },
        });
        if (project.state !== "CREATED") {
          return;
        }

        const files = await tx.file.findMany({
          where: { project_id: project.id },
        });

        await sendJob(
          PgBossJobConfig.UPLOAD_POST_PROCESSING,
          {
            task: "initiateWebScraping",
            projectId: project.id,
          },
          project,
        );

        await Promise.all(
          files.map(
            async (f) =>
              await sendJob(
                PgBossJobConfig.UPLOAD_POST_PROCESSING,
                {
                  fileId: f.id,
                  projectId: project.id,
                },
                project,
              ),
          ),
        );

        await tx.project.update({
          where: { id: project.id },
          data: {
            state: "INDEXING",
          },
        });
      });
    }),
});

export type ProjectRouter = typeof projectRouter;
