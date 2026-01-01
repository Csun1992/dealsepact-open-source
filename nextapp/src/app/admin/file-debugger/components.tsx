"use client";

import { type File } from "@prisma/client";
import { useState } from "react";
import Button from "~/app/_clientside/components/design-system/button";
import Spinner from "~/app/_clientside/components/design-system/spinner";
import { cn } from "~/app/_clientside/utils/style-util";
import { trpcClient } from "~/trpc/react";

export function ReindexFileButton({ file }: { file: File }) {
  const [reindexingStarted, setReindexingStarted] = useState(false);
  return (
    <Button
      variant={reindexingStarted ? "disabled" : "default"}
      onClick={async () => {
        setReindexingStarted(true);
        await trpcClient.file.reindexFile.mutate({
          fileId: file.id,
        });
        window.location.reload();
      }}
    >
      <div className="flex flex-row items-center gap-2">
        <div>Reindex File</div>
        {reindexingStarted && <Spinner className={cn("h-6 w-6 fill-white")} />}
      </div>
    </Button>
  );
}
