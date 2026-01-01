"use client";

import { type Project } from "@prisma/client";
import { APP_HEADER_HEIGHT } from "../_clientside/components/app-header";
import Button from "../_clientside/components/design-system/button";
import { trpcClient } from "~/trpc/react";
import { UserSettingKey } from "~/lib/types/user-setting/types";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Textarea from "../_clientside/components/design-system/text-area";

export default function SetDisclaimerPageClientSide({
  project,
}: {
  project: Project;
}) {
  const router = useRouter();
  const [disclaimerTemplate, setDisclaimerTemplate] = useState("");
  return (
    <div className="flex w-full flex-row justify-center">
      <div
        className="flex w-full max-w-[1100px] flex-col border-l border-r bg-white"
        style={{ height: `calc(100vh - ${APP_HEADER_HEIGHT}px)` }}
      >
        <div className="relative w-full flex-1">
          <div className="absolute inset-0 flex flex-col">
            <div className="flex w-full flex-col items-center py-4 pt-6">
              <h1 className="text-3xl">Setup Disclaimer Template</h1>
              <p className="text-lg">Paste in your disclaimer template.</p>
              <p className="text-gray-500">
                This will be added after the cover page to all CIMs you create
                in Dealspect.
              </p>
            </div>
            <div className="flex-1 p-4">
              <Textarea
                className="h-full w-full"
                placeholder={"Paste your disclaimer template here."}
                value={disclaimerTemplate}
                onChange={(event) => setDisclaimerTemplate(event.target.value)}
              />
            </div>
          </div>
        </div>
        <div className="flex w-full flex-row items-center justify-center gap-4 border-t-2 py-6">
          <Button size="lg" href={`/edit?projectId=${project.id}`}>
            Add Later
          </Button>
          <Button
            size="lg"
            managedLoading
            variant={disclaimerTemplate.length === 0 ? "disabled" : "default"}
            onClick={async () => {
              await trpcClient.userSetting.set.mutate({
                key: UserSettingKey.DISCLAIMER_TEMPLATE,
                value: disclaimerTemplate,
              });
              router.push(`/edit?projectId=${project.id}`);
            }}
          >
            Continue
          </Button>
        </div>
      </div>
    </div>
  );
}
