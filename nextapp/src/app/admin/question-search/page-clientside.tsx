"use client";

import type { inferRouterOutputs } from "@trpc/server";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import ArrayUtil from "~/lib/utils/array-util";
import MapUtil from "~/lib/utils/map-util";
import type { FileRouter } from "~/server/api/routers/files";

import { api } from "~/trpc/react";
import Button from "~/app/_clientside/components/design-system/button";

function ByFileDebugDataView({
  answerResult,
}: {
  answerResult: inferRouterOutputs<FileRouter>["answerDataroomQuestion"];
}) {
  if (answerResult == null) {
    return "";
  }
  const byFileId = MapUtil.groupBy(
    answerResult.debugData.vectorSearchResult.map((r) => ({
      distance: r.chunk.distance,
      ...r,
    })),
    (r) => r.file.id,
  );
  const justFilesById = new Map(
    answerResult.debugData.vectorSearchResult.map((r) => [r.file.id, r.file]),
  );
  const fileIdsSortedByDistanceAsc = Array.from(byFileId.keys())
    .map((id) => ({
      id,
      minDistance: Math.min(...byFileId.get(id)!.map((r) => r.distance)),
    }))
    .sort(
      ({ minDistance: aMinDistance }, { minDistance: bMinDistance }) =>
        aMinDistance - bMinDistance,
    )
    .map(({ id }) => id);

  return (
    <div>
      <h2 className="pb-8 text-3xl font-extrabold">
        Files Returned From Vector Search
      </h2>
      <table>
        <thead>
          <tr>
            <td className="pb-4 text-2xl font-extrabold">File</td>
            <td className="pb-4 text-2xl font-extrabold">Text Chunk</td>
          </tr>
        </thead>
        <tbody>
          {fileIdsSortedByDistanceAsc.map((fileId, idx) => {
            const debugDataArray = byFileId.get(fileId)!;
            const file = justFilesById.get(fileId)!;
            const best = ArrayUtil.minBy(
              debugDataArray,
              ({ distance }) => distance,
            );
            return (
              <tr key={fileId}>
                <td>
                  <div>#{idx}</div>
                  <a
                    href={`/admin/file-debugger?fileId=${fileId}`}
                    target="_blank"
                    className="text-clickable underline hover:text-clickablehover"
                  >
                    <h2 className="text-xl font-bold">{file.name}</h2>
                  </a>
                  <h2 className="text-lg font-bold">
                    Best Text Chunk Distance: {best.chunk.distance}
                  </h2>
                </td>
                <td>
                  <pre className="m-2 max-w-3xl whitespace-pre-wrap rounded-md border-2 p-4">
                    {JSON.stringify(best.chunk, null, 2)}
                  </pre>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ByTextChunksDebugDataView({
  answerResult,
}: {
  answerResult: inferRouterOutputs<FileRouter>["answerDataroomQuestion"];
}) {
  if (answerResult == null) {
    return "";
  }
  return (
    <div>
      <h2 className="pb-8 text-3xl font-extrabold">
        Text Chunks Returned From Vector Search
      </h2>
      <table>
        <thead>
          <tr>
            <td className="pb-4 text-2xl font-extrabold">File</td>
            <td className="pb-4 text-2xl font-extrabold">Text Chunk</td>
          </tr>
        </thead>
        <tbody>
          {answerResult.debugData.vectorSearchResult.map(
            ({ file, chunk }, idx) => {
              const fileId = file.id;
              return (
                <tr key={chunk.id}>
                  <td>
                    <div>#{idx}</div>
                    <a
                      href={`/admin/file-debugger?fileId=${fileId}`}
                      target="_blank"
                      className="text-clickable underline hover:text-clickablehover"
                    >
                      <h2 className="text-xl font-bold">{file.name}</h2>
                      <h2 className="text-lg font-bold">
                        Distance: {chunk.distance}
                      </h2>
                    </a>
                  </td>
                  <td>
                    <pre className="m-2 max-w-3xl whitespace-pre-wrap rounded-md border-2 p-4">
                      {JSON.stringify(chunk, null, 2)}
                    </pre>
                  </td>
                </tr>
              );
            },
          )}
        </tbody>
      </table>
    </div>
  );
}

function DebugDataView({
  answerResult,
}: {
  answerResult: inferRouterOutputs<FileRouter>["answerDataroomQuestion"];
}) {
  const [viewSelectorState, setViewSelectorState] = useState<string>("By File");

  return (
    <div className="rounded-md border-2 bg-white p-8">
      <div className="flex flex-row gap-4 pb-8">
        {["By File", "By Text Chunks"].map((_state) => (
          <Button
            key={_state}
            variant={viewSelectorState === _state ? "default" : "ghost"}
            onClick={() => setViewSelectorState(_state)}
          >
            {_state}
          </Button>
        ))}
      </div>
      {viewSelectorState === "By File" && (
        <ByFileDebugDataView answerResult={answerResult} />
      )}
      {viewSelectorState === "By Text Chunks" && (
        <ByTextChunksDebugDataView answerResult={answerResult} />
      )}
    </div>
  );
}

export default function QuestionSearchPage() {
  const searchParams = useSearchParams();
  const projectIdString = searchParams.get("projectId");
  const projectId = Number.parseInt(projectIdString ?? "");
  const trpcClient = api.useUtils().client;
  const [answerResult, setAnswerResult] = useState<
    null | inferRouterOutputs<FileRouter>["answerDataroomQuestion"]
  >(null);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  console.log("qs page", { answerResult });

  return (
    <main className="flex min-h-screen flex-col items-center text-black">
      <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16">
        <h1 className="text-5xl font-extrabold tracking-tight sm:text-[5rem]">
          Search for Files by Question
        </h1>
        <div>
          Question:
          <input
            type="text"
            className="w-96"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div>
          <Button
            variant={isLoading || query.length === 0 ? "disabled" : "default"}
            onClick={async () => {
              setIsLoading(true);
              setAnswerResult(null);
              try {
                const result =
                  await trpcClient.file.answerDataroomQuestion.query({
                    query,
                    projectId,
                  });
                setAnswerResult(result);
              } catch (e) {
                console.log("Caught error");
                console.error(e);
              } finally {
                setIsLoading(false);
              }
            }}
          >
            {isLoading ? "Searching..." : "Submit"}
          </Button>
        </div>
        {answerResult != null && (
          <div>
            <a
              target="_blank"
              href={`/admin/cot?uuid=${answerResult.chainOfThoughtUuid}`}
            >
              Chain of Thought
            </a>
          </div>
        )}
        {answerResult?.result != null && (
          <div>
            <div className="w-full rounded-md border-2 bg-white p-4">
              <h2 className="pb-8 text-3xl font-extrabold">Answer</h2>
              {JSON.stringify(answerResult.result.answer)}
              <div className="h-8" />
              <div key={answerResult.result.source.chunkId}>
                <h2 className="border-bottom-2 pb-4 text-2xl font-extrabold">
                  Source {1}:
                </h2>
                <div className="flex flex-row flex-wrap justify-between">
                  <div>
                    <h3 className="pb-4 text-xl font-bold">
                      {answerResult.result.evaluator}
                    </h3>
                    <pre className="m-2 max-w-xl whitespace-pre-wrap rounded-md border-2 p-4">
                      {JSON.stringify(answerResult.result.aiAnswer, null, 2)}
                    </pre>
                  </div>
                  <div>
                    <a
                      href={`/admin/file-debugger?fileId=${answerResult.result.source.fileId}`}
                      target="_blank"
                    >
                      <h3 className="pb-4 text-xl font-bold">File</h3>
                      <pre className="m-2 max-w-xl whitespace-pre-wrap rounded-md border-2 p-4">
                        {JSON.stringify(
                          answerResult.result.source.fileId,
                          null,
                          2,
                        )}
                      </pre>
                    </a>
                  </div>
                  <div>
                    <h3 className="pb-4 text-xl font-bold">Text Chunk</h3>
                    <pre className="m-2 max-w-xl whitespace-pre-wrap rounded-md border-2 p-4">
                      {JSON.stringify(
                        answerResult.result.source.chunkId,
                        null,
                        2,
                      )}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
            <div className="h-8" />
            <DebugDataView answerResult={answerResult} />
          </div>
        )}
      </div>
    </main>
  );
}
