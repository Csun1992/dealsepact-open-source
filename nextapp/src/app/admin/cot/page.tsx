import { z } from "zod";
import { serversideAdminRequired } from "~/server/auth/util";
import { prisma } from "~/server/db";
import ArrayUtil from "~/lib/utils/array-util";
import CotDebuggerPageClientside from "./page-clientside";

const paramsSchema = z.object({
  uuid: z.string(),
});

export default async function CotDebuggerPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  await serversideAdminRequired();
  const params = paramsSchema.parse(await searchParams);
  const aiCallsUnsorted = await prisma.aICall.findMany({
    where: { chain_of_thought_uuid: params.uuid },
  });
  const aiCalls = ArrayUtil.sortAscending(
    aiCallsUnsorted,
    (aiCall) => aiCall.created_at.getTime() - aiCall.duration_ms,
  );

  return <CotDebuggerPageClientside aiCalls={aiCalls} />;
}
