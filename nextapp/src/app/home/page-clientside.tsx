"use client";

import { type Project } from "@prisma/client";

import Button from "~/app/_clientside/components/design-system/button";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { TextInputSection } from "../_clientside/components/design-system/text-input";
import { api, trpcClient } from "~/trpc/react";
import { type ProjectWithFileCount } from "~/server/db.types";
import Modal from "../_clientside/components/design-system/modal";
import { useStillProcessingProjectIds } from "../_clientside/hooks/use-still-processing";
import { APP_HEADER_HEIGHT } from "../_clientside/components/app-header";
import FormValidationBox from "../_clientside/components/design-system/form-validation-box";
import { isMinimumQualityUrl } from "~/lib/utils/url";
import Logger from "../_clientside/utils/logger";
import { StatusBox } from "../sign-in/page-clientside";

function getFormattedDateString(date: Date) {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

function projectStatus(project: ProjectWithFileCount, isProcessing: boolean) {
  if (project.state === "CREATED") {
    return (
      <div className="flex flex-row items-center gap-4 text-[#8C770D]">
        <div className="h-3 w-3 rounded-full bg-[#E9C617]" />
        Upload files
      </div>
    );
  }
  if (isProcessing) {
    return (
      <div className="flex flex-row items-center gap-4 text-[#3770C3]">
        <div className="h-3 w-3 rounded-full bg-[#3770C3]" />
        Processing
      </div>
    );
  }
  return (
    <div className="flex flex-row items-center gap-4 text-[#008767]">
      <div className="h-3 w-3 rounded-full bg-[#008767]" />
      Ready
    </div>
  );
}

export function getSiteUrlErrors(urlUserInput: string) {
  if (isMinimumQualityUrl(urlUserInput)) {
    return [];
  }
  return ["Please enter a valid URL."];
}

function getProjectNameErrors(name: string, existingProjects: Project[]) {
  if (existingProjects.every((p) => p.name !== name)) {
    return [];
  }
  return [`You already have a deal named "${name}". Choose a different name.`];
}

function AddProjectModal({
  existingProjects,
}: {
  existingProjects: Project[];
}) {
  const router = useRouter();
  const trpcClient = api.useUtils().client;
  const isCheckoutCompleteFlow = useIsCheckoutCompleteFlow();
  const [isCreating, setIsCreating] = useState(false);
  const [creationError, setCreationError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [siteUrl, setSiteUrl] = useState("");

  const siteUrlErrors = siteUrl.length === 0 ? [] : getSiteUrlErrors(siteUrl);
  const nameErrors =
    name.length === 0 ? [] : getProjectNameErrors(name, existingProjects);

  const isButtonDisabled =
    siteUrl.length === 0 ||
    name.length === 0 ||
    siteUrlErrors.length > 0 ||
    nameErrors.length > 0 ||
    isCreating;
  return (
    <>
      {isCheckoutCompleteFlow && (
        <div className="pb-8">
          <StatusBox state="success">
            Payment successful!
            <br />
            Enter deal details to get started.
          </StatusBox>
        </div>
      )}
      <TextInputSection
        label="Deal name"
        type="text"
        placeholder="Enter your deal name"
        errors={nameErrors}
        disabled={isCreating}
        value={name}
        onChange={(ev) => {
          setCreationError(null);
          setName(ev.currentTarget.value);
        }}
      ></TextInputSection>
      <div className="h-4" />
      <TextInputSection
        label="Business website"
        type="url"
        placeholder="The website URL of the business for sale"
        disabled={isCreating}
        errors={siteUrlErrors}
        value={siteUrl}
        onChange={(ev) => {
          setCreationError(null);
          setSiteUrl(ev.currentTarget.value);
        }}
      ></TextInputSection>
      <div className="h-8" />
      <div className="flex w-full flex-col items-center">
        <Button
          size="lg"
          onClick={async () => {
            Logger.event("project-create-attempt", {
              logData: { name, siteUrl },
            });
            setIsCreating(true);
            setCreationError(null);
            try {
              const project = await trpcClient.file.createProject.mutate({
                projectName: name,
                websiteUrl: siteUrl,
              });
              Logger.event("project-create-success", {
                logData: { name, siteUrl },
              });
              router.push(`/edit?projectId=${project.id}`);
            } catch (error) {
              Logger.error("project-create-failure", {
                error,
                logData: { name, siteUrl },
              });
              setCreationError(
                `An unexpected error occured while attempting to create the deal. Please try again.`,
              );
              setIsCreating(false);
            }
          }}
          variant={isButtonDisabled ? "disabled" : "default"}
          loading={isCreating}
        >
          Create
        </Button>
        {creationError && (
          <div className="pt-4">
            <FormValidationBox
              state="error"
              message={`We could not find any content at "${siteUrl}".\nDouble check the website URL and try again.`}
            />
          </div>
        )}
      </div>
    </>
  );
}

function PaywallModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  return (
    <Modal title="Create a new deal" onClose={onClose}>
      <h2 className="mb-2 text-lg font-semibold">Confirm Your Purchase</h2>

      <div className="mb-4 flex w-full flex-col items-center py-4">
        <div className="flex items-baseline space-x-2">
          <span className="text-gray-500 line-through">$500</span>
          <span className="text-2xl font-bold">$100</span>
        </div>
        <div className="mt-1">
          <span className="inline-block rounded bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-800">
            80% Off Applied
          </span>
        </div>
      </div>

      <ul className="mb-4 list-disc space-y-1 pb-2 pl-5 text-sm text-gray-700">
        <li>AI-powered CIM writing – save hours of work</li>
        <li>Expert-level structure &amp; formatting</li>
        <li>Export to Powerpoint</li>
      </ul>

      <div className="flex w-full items-center justify-center">
        <Button
          size="unset"
          variant={isLoading ? "disabled" : "default"}
          loading={isLoading}
          onClick={async () => {
            setIsLoading(true);
            try {
              const { checkoutUrl } =
                await trpcClient.payment.getCheckoutLink.mutate();
              if (checkoutUrl == null) {
                Logger.error("stripe-got-null-checkout-url", { logData: {} });
                return;
              }
              router.push(checkoutUrl);
            } finally {
              setIsLoading(false);
            }
          }}
        >
          Continue to Payment
        </Button>
      </div>

      <p className="mt-3 text-center text-xs text-gray-500">
        Secure payment via Stripe. No hidden fees.
      </p>
    </Modal>
  );
}

function useIsCheckoutCompleteFlow() {
  const searchParams = useSearchParams();
  return searchParams.get("action") === "new_project";
}

export default function HomeClientside({
  projects,
  projectIdsStillProcessing,
  creditsOnPageLoad,
}: {
  projects: ProjectWithFileCount[];
  projectIdsStillProcessing: number[];
  creditsOnPageLoad: number;
}) {
  const isCheckoutCompleteFlow = useIsCheckoutCompleteFlow();
  const stillProcessingProjectIds = useStillProcessingProjectIds(
    projects,
    projectIdsStillProcessing,
  );
  const shouldDefaultAddProjectModal =
    creditsOnPageLoad > 0 && isCheckoutCompleteFlow;
  const [isProjectCreationOverlayOpen, setIsProjectCreationOverlayOpen] =
    useState(shouldDefaultAddProjectModal);
  const [isPaywallModalOpen, setIsPaywallModalOpen] = useState(false);
  const router = useRouter();
  const projectIdsStillProcessingSet = new Set(stillProcessingProjectIds);
  return (
    <main className="flex w-full flex-col items-center">
      <div
        className="w-[1100px] max-w-full border-l border-r bg-white"
        style={{ minHeight: `calc(100vh - ${APP_HEADER_HEIGHT}px)` }}
      >
        <div className="flex flex-row items-center justify-between border-b px-8 py-6">
          <h1 className="text-3xl">Deals</h1>
          <Button
            variant="default"
            managedLoading
            onClick={async () => {
              Logger.event("open-add-project-modal", {
                logData: {},
              });
              const availableCredits =
                await trpcClient.payment.getUserCredits.query();
              if (availableCredits === 0) {
                setIsPaywallModalOpen(true);
              } else {
                setIsProjectCreationOverlayOpen(true);
              }
            }}
          >
            Create Deal
          </Button>
        </div>
        {projects.length === 0 && (
          <div className="flex w-full items-center justify-center py-24 text-lg">
            <span>You don&apos;t have any deals currently</span>
          </div>
        )}
        {projects.length > 0 && (
          <table className="w-full table-fixed">
            <colgroup>
              <col className="w-auto" />
              <col className="w-48" />
              <col className="w-48" />
            </colgroup>
            <thead>
              <tr className="border-b pb-4 pt-8 text-xl">
                <th className="px-4 py-2 text-left font-normal">Name</th>
                <th className="px-4 py-2 text-left font-normal">Created</th>
                <th className="px-4 py-2 text-left text-center font-normal">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr
                  key={project.id}
                  className="cursor-pointer border-b"
                  onClick={() => {
                    router.push(`/edit?projectId=${project.id}`);
                  }}
                >
                  <td className="px-4 py-2 text-xl">{project.name}</td>
                  <td className="px-4 py-2">
                    <span>{getFormattedDateString(project.created_at)}</span>
                  </td>
                  <td className="flex items-center justify-center px-4 py-8">
                    {projectStatus(
                      project,
                      projectIdsStillProcessingSet.has(project.id),
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="h-24" />
        {isProjectCreationOverlayOpen && (
          <Modal
            title="Create a new Deal"
            onClose={() => setIsProjectCreationOverlayOpen(false)}
          >
            <AddProjectModal existingProjects={projects} />
          </Modal>
        )}
        {isPaywallModalOpen && (
          <PaywallModal onClose={() => setIsPaywallModalOpen(false)} />
        )}
      </div>
    </main>
  );
}
