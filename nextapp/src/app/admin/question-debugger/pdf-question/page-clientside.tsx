"use client";

import type { inferRouterOutputs } from "@trpc/server";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { FileRouter } from "~/server/api/routers/files";

import { api } from "~/trpc/react";

export default function PDFQuestionPageClientside() {
  const searchParams = useSearchParams();
  const projectIdString = searchParams.get("projectId");
  const projectId = Number.parseInt(projectIdString ?? "");
  const trpcClient = api.useUtils().client;
  const [answerResult, setAnswerResult] = useState<
    null | inferRouterOutputs<FileRouter>["answerPDFQuestion"]
  >(null);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);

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
          <button
            type="submit"
            className="rounded-md bg-black px-10 py-3 font-semibold text-white transition hover:bg-black/80"
            disabled={isLoading || query.length === 0}
            onClick={async () => {
              console.log("Before calling answerPDFQuestion");
              setIsLoading(true);
              setAnswerResult(null);
              try {
                console.log("Calling answerPDFQuestion");
                const result = await trpcClient.file.answerPDFQuestion.query({
                  query,
                  projectId,
                });
                console.log("---------------------------------------");
                console.log("query finished");
                console.log(result);
                setAnswerResult(result);
              } catch (e) {
                console.log("Caught error");
                console.error(e);
              }
              /*try {
                const result = await trpcClient.file.answerExcelQuestion.query({
                  query,
                  projectId,
                });
                setAnswerResult(result);
              } catch (e) {
                console.error(e);
              }*/
              console.log("after calling");
              setIsLoading(false);
            }}
          >
            {isLoading ? "Searching..." : "Submit"}
          </button>
        </div>
        {answerResult != null && (
          <div>
            {answerResult.answersForTopFiles.map(
              ({ file, chunk, answer }, idx) => (
                <div
                  key={idx}
                  className="mb-4 rounded-md border p-4 shadow"
                  onClick={() => console.log({ file, chunk, answer })}
                >
                  <div className="flex flex-row justify-between">
                    <h3 className="font-bolder pb-2 text-lg">{file.name}</h3>
                    <p>File ID: {file.id}</p>
                  </div>
                  <div>Chunk Distance: {chunk.distance.toPrecision(3)}</div>
                  <div>Answer reasoning: {answer.reasoning}</div>
                  <div>
                    Answer:{" "}
                    <span
                      className={`h-4 w-4 ${answer.error ? "background-red" : "background-green"}`}
                    />
                  </div>
                  <div>
                    <table>
                      {answer.numericalAnswer?.map((formula, idx) => {
                        return (
                          <tr key={idx}>
                            <td>{JSON.stringify(formula)}</td>
                          </tr>
                        );
                      })}
                    </table>
                  </div>
                </div>
              ),
            )}
            <div>
              <table>
                <thead>
                  <tr>
                    <td>Info</td>
                    <td>Chunk Text Content</td>
                  </tr>
                </thead>
                <tbody>
                  {answerResult.filesWithChunks.map((f) => {
                    return (
                      <tr key={f.chunk.id}>
                        <td>
                          <pre className="m-2 max-w-xl whitespace-pre-wrap rounded-md border-2 p-4">
                            {JSON.stringify(
                              {
                                filename: f.file?.name,
                                distance: f.chunk.distance,
                              },
                              null,
                              2,
                            )}
                          </pre>
                        </td>
                        <td>{f.chunk.text}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
