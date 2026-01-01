import { serversideAuthRequired } from "~/server/auth/util";
import SetDisclaimerPageClientSide from "./set-disclaimer-page-clientside";
import { prisma } from "~/server/db";

export default async function SetDisclaimerPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await serversideAuthRequired();
  const params = await searchParams;
  const projectIdString = params.projectId;
  if (typeof projectIdString !== "string") {
    throw new Error("Bad projectId");
  }

  const project = await prisma.project.findUniqueOrThrow({
    where: { id: Number.parseInt(projectIdString), user_id: session.user.id },
  });

  return <SetDisclaimerPageClientSide project={project} />;
}
