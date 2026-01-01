"use client";

import { useQuery } from "@tanstack/react-query";
import { useDebouncedEffect } from "@wojtekmaj/react-hooks";
import { useState } from "react";
import Button from "~/app/_clientside/components/design-system/button";
import Clickable from "~/app/_clientside/components/design-system/clickable";
import Spinner from "~/app/_clientside/components/design-system/spinner";
import { TextInputSection } from "~/app/_clientside/components/design-system/text-input";
import { cn } from "~/app/_clientside/utils/style-util";
import { trpcClient } from "~/trpc/react";
import AdminPageContent from "../AdminPageContent";

const PAGE_SIZE = 100;

const FOOTER_PAGE_COUNT = 10;

const getPaginationIndices = (pageIdx: number, numPages: number): number[] => {
  if (numPages <= FOOTER_PAGE_COUNT) {
    return Array.from({ length: numPages }, (_, i) => i);
  }

  const middleBlockCount = FOOTER_PAGE_COUNT - 2;
  const leftOffset = Math.floor((middleBlockCount - 1) / 2);
  const rightOffset = middleBlockCount - leftOffset - 1;
  const beginningThreshold = leftOffset + 1;
  const endThreshold = numPages - rightOffset - 1;

  const pages: number[] = [];

  if (pageIdx <= beginningThreshold) {
    for (let i = 0; i < FOOTER_PAGE_COUNT - 1; i++) {
      pages.push(i);
    }
    pages.push(numPages - 1);
  } else if (pageIdx >= endThreshold) {
    pages.push(0);
    for (let i = numPages - (FOOTER_PAGE_COUNT - 1); i < numPages; i++) {
      pages.push(i);
    }
  } else {
    pages.push(0);
    for (let i = pageIdx - leftOffset; i <= pageIdx + rightOffset; i++) {
      pages.push(i);
    }
    pages.push(numPages - 1);
  }

  return pages;
};

export default function AdminLogsPageClientside() {
  const [userFilter, setUserFilter] = useState("");
  const [eventTypeFilter, setEventTypeFilter] = useState("");
  const [pageIdx, setPageIdx] = useState(0);
  const logsQuery = useQuery({
    initialData: { logs: [], count: 0 },
    queryKey: ["logs"],
    queryFn: async () =>
      await trpcClient.admin.getLogs.query({
        filters: {
          userFilter,
          eventTypeFilter,
        },
        skip: pageIdx * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
  });

  useDebouncedEffect(() => {
    void logsQuery.refetch();
  }, [userFilter, eventTypeFilter, pageIdx]);

  const logs = logsQuery.data.logs;
  const count = logsQuery.data.count;

  const firstDisplayedIdx = pageIdx * PAGE_SIZE;

  const numPages = Math.ceil(count / PAGE_SIZE);

  return (
    <AdminPageContent>
      <div className="sticky top-0 flex flex-row gap-2 border-b-2 bg-white px-2 py-4">
        <TextInputSection
          label={"User Filter"}
          type={"text"}
          placeholder={"Enter email or user ID"}
          value={userFilter}
          onChange={(ev) => setUserFilter(ev.currentTarget.value)}
        />
        <TextInputSection
          label={"Event Type Filter"}
          type={"text"}
          placeholder={"Enter event type"}
          value={eventTypeFilter}
          onChange={(ev) => setEventTypeFilter(ev.currentTarget.value)}
        />
        <div className="flex-1"></div>
        <div className="flex flex-col items-center justify-center">
          <Button size="lg" onClick={() => logsQuery.refetch()}>
            Query
          </Button>
        </div>
      </div>
      {logsQuery.isLoading && <Spinner />}
      {!logsQuery.isLoading && logs.length === 0 && (
        <div className="flex w-full items-center justify-center py-12">
          No logs found!
        </div>
      )}
      {!logsQuery.isLoading && logs.length > 0 && (
        <table className="w-full max-w-[1440px] table-fixed">
          <thead>
            <tr>
              <th style={{ width: "5%" }}>#</th>
              <th style={{ width: "10%" }}>Event</th>
              <th style={{ width: "55%" }}>Data</th>
              <th style={{ width: "15%" }}>Message</th>
              <th style={{ width: "15%" }}>Time</th>
            </tr>
          </thead>
          <tbody className="max-w-[1440px]">
            {logs.map((log, logIdx) => (
              <tr
                key={log.id}
                className="h-24 max-w-[1440px] overflow-clip border-b-2 py-1"
              >
                <td style={{ width: "5%" }}>
                  {firstDisplayedIdx + logIdx + 1}
                </td>
                <td style={{ width: "10%" }}>{log.event_type}</td>
                <td style={{ width: "55%", maxWidth: "55%" }}>
                  <div className="max-h-[6rem] max-w-full overflow-hidden break-words">
                    {JSON.stringify(log.data, null, 2)}
                  </div>
                </td>
                <td
                  style={{ width: "15%" }}
                  className="overflow-hidden truncate"
                >
                  <div className="max-h-[6rem] max-w-full overflow-hidden break-words">
                    {log.message}
                  </div>
                </td>
                <td style={{ width: "15%" }}>
                  {log.event_time.toLocaleDateString()}{" "}
                  {log.event_time.toLocaleTimeString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {count > PAGE_SIZE && (
        <div className="sticky bottom-0 w-full flex-row border-t-2 bg-white py-2">
          <div className="flex-1" />
          <div className="flex flex-row gap-2">
            {getPaginationIndices(pageIdx, numPages).map((idx) => (
              <Clickable
                key={idx}
                onClick={async () => {
                  setPageIdx(idx);
                  await logsQuery.refetch();
                }}
              >
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center bg-[#aaaaaa]",
                    idx === pageIdx && "bg-[#777777]",
                  )}
                >
                  {idx + 1}
                </div>
              </Clickable>
            ))}
          </div>
        </div>
      )}
    </AdminPageContent>
  );
}
