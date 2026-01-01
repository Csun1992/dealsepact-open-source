import { type Project } from "@prisma/client";
import { trpcClient } from "~/trpc/react";

import { useQuery } from "@tanstack/react-query";

export function useStillProcessingProjectIds(
  projects: (number | Project)[],
  initialProjectIdsStillProcessing: number[],
) {
  const projectIds = projects.map((p) => (typeof p === "object" ? p.id : p));
  const projectIdsStillProcessing = useQuery({
    initialData: initialProjectIdsStillProcessing,
    queryKey: ["projectIdsStillProcessing"],
    queryFn: () =>
      trpcClient.file.getProjectsStillProcessing.query({
        projectIds,
      }),
    refetchInterval: ({ state: { data } }) =>
      data != null && data.length === 0 ? false : 3000, // Stop polling when data is empty
  });

  return projectIdsStillProcessing.data;
}
