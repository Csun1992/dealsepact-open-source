import { serversideAuthRequired } from "~/server/auth/util";

import { prisma } from "~/server/db";
import { Suspense } from "react";
import HomeClientside from "~/app/home/page-clientside";
import { api } from "~/trpc/server";
import { WEBSITE_MIME_TYPES } from "~/lib/utils/mime-types";

export default async function Home() {
  const session = await serversideAuthRequired();
  const projects = await prisma.project.findMany({
    where: { user_id: session.user.id },
    orderBy: { created_at: "desc" },
    include: {
      _count: {
        select: {
          file: { where: { mime_type: { notIn: WEBSITE_MIME_TYPES } } },
        },
      },
    },
  });

  const projectIdsStillProcessing = await api.file.getProjectsStillProcessing({
    projectIds: projects.map((p) => p.id),
  });

  return (
    <Suspense>
      <HomeClientside
        projects={projects}
        projectIdsStillProcessing={projectIdsStillProcessing}
        creditsOnPageLoad={session.user.credits}
      />
    </Suspense>
  );
}
