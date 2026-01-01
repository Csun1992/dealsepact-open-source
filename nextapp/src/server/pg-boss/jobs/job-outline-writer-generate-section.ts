import { z } from "zod";
import { type PgBossJob } from "./job.types";
import { prisma } from "~/server/db";
import Logger from "~/server/utils/logger";
import { v4 } from "uuid";
import writeCimUsingOutline from "~/server/api/agents/writer-agent-outline";
import { getDefaultOutline, OUTLINE_KEY } from "~/lib/types/default-outline";
import { getNumberOfJobsForProject } from "./job-utils";
import sendEmail from "~/server/utils/email/send-email";
import { generateProjectReadyEmailContent } from "~/server/utils/email/templates/project-ready-email";
import { AdvisoryLockType, withPsqlAdvisoryLock } from "~/lib/utils/lock-utils";
import { Prisma, type Project } from "@prisma/client";
import { UserSettingKey } from "~/lib/types/user-setting/types";
import { getUserSetting } from "~/server/api/routers/user-setting/user-setting-router";

const jobDataSchema = z.object({
  projectId: z.number(),
  sectionType: z.string(),
});

async function getExistingOrCreateGenDocSection(
  project: Project,
  sectionType: string,
  sortOrder: number,
) {
  const existingGenDocSection = await prisma.genDocSection.findFirst({
    where: { project_id: project.id, title: sectionType },
  });
  if (existingGenDocSection != null) {
    return existingGenDocSection;
  }
  const newGenDocSection = await prisma.genDocSection.create({
    data: {
      title: sectionType,
      narrative: "",
      project_id: project.id,
      sort_order: sortOrder,
      sources: [],
      charts: [],
      markdown_content: null,
      structured_content: Prisma.DbNull,
    },
  });
  return newGenDocSection;
}

const outlineWriterGenerateSectionJob: PgBossJob<typeof jobDataSchema> = {
  name: "outline-writer-generate-section",
  dataType: jobDataSchema,
  workOptions: { batchSize: 2, pollingIntervalSeconds: 5 },
  sendOptions: {
    expireInMinutes: 8,
  },
  handler: async (jobData) => {
    const { projectId, sectionType } = jobData;
    const project = await prisma.project.findUniqueOrThrow({
      where: { id: projectId },
    });
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: project.user_id },
    });
    const redaction = await getUserSetting(user, UserSettingKey.REDACTION);
    const outlineKey = await getUserSetting(user, UserSettingKey.OUTLINE_NAME);
    const DEFAULT_OUTLINE = getDefaultOutline(
      redaction ?? false,
      outlineKey ?? OUTLINE_KEY.DEFAULT,
    );

    const outline = DEFAULT_OUTLINE[sectionType];
    if (outline == null) {
      throw new Error("The section type is not valid");
    }
    const sectionNames = Object.keys(DEFAULT_OUTLINE);
    const sortOrder = sectionNames.indexOf(sectionType);
    const genDocSection = await getExistingOrCreateGenDocSection(
      project,
      sectionType,
      sortOrder,
    );

    const attribution = {
      user,
      project,
      chainOfThoughtUUID: v4(),
    };

    Logger.event("cim-writer-with-outline-call", {
      attribution,
      sectionId: genDocSection.id,
      sectionType: sectionType,
      outline,
    });
    const timeBeforeCimWriterCall = new Date();
    let writerResult = null;
    try {
      writerResult = await writeCimUsingOutline(
        attribution,
        sectionType,
        outline,
      );
    } catch (error) {
      await prisma.genDocSection.delete({ where: { id: genDocSection.id } });
      throw error;
    }
    Logger.event("cim-writer-with-outline-pp-result", {
      attribution,
      writerResultIsNull: writerResult == null,
      durationMs: new Date().getTime() - timeBeforeCimWriterCall.getTime(),
      sectionId: genDocSection.id,
      sectionType: sectionType,
    });
    if (writerResult == null) {
      await prisma.genDocSection.delete({ where: { id: genDocSection.id } });
      Logger.error("writeCimUsingOutline-pp-failure", {
        data: {
          attribution,
          existingSectionId: genDocSection.id,
          projectId,
          sectionType,
          outline,
        },
      });
      throw new Error(
        "Unexpected null writerResult when writing section in post processing",
      );
    }

    const { markdown, sources, charts, structuredContent } = writerResult;
    await prisma.genDocSection.update({
      where: {
        id: genDocSection.id,
      },
      data: {
        markdown_content: markdown,
        structured_content: structuredContent,
        sources,
        charts,
        chain_of_thought_uuid: attribution.chainOfThoughtUUID,
      },
    });
  },
  postCompletionHandler: async ({ projectId }) => {
    const numWriterJobsRemaining = await getNumberOfJobsForProject(
      projectId,
      outlineWriterGenerateSectionJob,
    );
    if (numWriterJobsRemaining > 0) {
      return;
    }

    let didUpdate = false;
    await withPsqlAdvisoryLock(
      AdvisoryLockType.PROJECT,
      projectId,
      async () => {
        const project = await prisma.project.findUniqueOrThrow({
          where: { id: projectId },
        });
        if (project.state === "READY") {
          return;
        }
        await prisma.project.update({
          where: {
            id: projectId,
          },
          data: {
            state: "READY",
          },
        });
        didUpdate = true;
        Logger.event("post-processing-outline-writing-complete", {
          projectId,
        });
      },
    );

    if (didUpdate) {
      const { user, ...project } = await prisma.project.findUniqueOrThrow({
        where: { id: projectId },
        include: { user: true },
      });
      if (user.email != null) {
        await sendEmail(user.email, generateProjectReadyEmailContent(project));
      }
    }
  },
};

export default outlineWriterGenerateSectionJob;
