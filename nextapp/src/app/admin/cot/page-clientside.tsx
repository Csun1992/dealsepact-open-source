"use client";

import { type AICall } from "@prisma/client";
import type OpenAI from "openai";
import { useState } from "react";
import Clickable from "~/app/_clientside/components/design-system/clickable";
import TextInput from "~/app/_clientside/components/design-system/text-input";
import { cn } from "~/app/_clientside/utils/style-util";

function tryParse(obj: string | null | undefined): string | null | undefined {
  try {
    // @ts-ignore
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return JSON.stringify(JSON.parse(obj), null, 2);
  } catch {
    return obj;
  }
}

function MessageView({
  role,
  content,
  idx,
}: {
  role?: string;
  content?: string | null;
  idx: number;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  return (
    <Clickable
      onClick={() => {
        const selection = window.getSelection();
        if (selection && selection.toString().length > 0) {
          return;
        }
        setIsExpanded(!isExpanded);
      }}
    >
      <div className={cn("px-4 py-4", idx % 2 === 1 && "bg-[#f2f2f6]")}>
        <p className="text-xl">{role?.toUpperCase()}:</p>
        <p className={isExpanded ? "" : "line-clamp-3"}>
          {content?.toString()}
        </p>
      </div>
    </Clickable>
  );
}

function MessagesView({
  prompt,
  response,
}: {
  prompt: OpenAI.Chat.Completions.ChatCompletionCreateParamsNonStreaming;
  response: OpenAI.Chat.Completions.ChatCompletion;
}) {
  const res = response.choices.at(0)?.message;
  return (
    <div>
      {prompt.messages.map((m, idx) => (
        <MessageView
          key={idx}
          role={m.role.toUpperCase()}
          content={m.content?.toString()}
          idx={idx}
        />
      ))}
      <MessageView
        role={res?.role.toUpperCase()}
        content={tryParse(res?.content)}
        idx={prompt.messages.length}
      />
    </div>
  );
}

function AICallDebugView({ aiCall }: { aiCall: AICall }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { prompt, response } = typeCastAiCall(aiCall);

  return (
    <div>
      <Clickable
        onClick={() => {
          setIsExpanded(!isExpanded);
        }}
      >
        <div
          className={cn(
            "sticky top-0 border-2 bg-[#f2f6f2] px-4 py-4 text-3xl",
            isExpanded && "border-b-1 rounded-t-lg",
            !isExpanded && "rounded-lg",
          )}
        >
          {aiCall.purpose}
        </div>
      </Clickable>
      {isExpanded && (
        <pre className="rounded-bottom-lg w-full whitespace-pre-wrap border">
          <MessagesView prompt={prompt} response={response} />
        </pre>
      )}
    </div>
  );
}

function typeCastAiCall(aiCall: AICall) {
  const { prompt, response, ...rest } = aiCall;
  return {
    ...rest,
    prompt:
      prompt as unknown as OpenAI.Chat.Completions.ChatCompletionCreateParamsNonStreaming,
    response: response as unknown as OpenAI.Chat.Completions.ChatCompletion,
  };
}

function userRegexMatches(userRegex: string, targetString: string): boolean {
  try {
    const regex = new RegExp(userRegex);
    return regex.test(targetString);
  } catch {
    return false;
  }
}

function passesFilter(
  targetString: unknown,
  userFilter: string,
  isRegex: boolean,
) {
  if (typeof targetString !== "string") {
    return false;
  }
  if (isRegex) {
    return userRegexMatches(userFilter, targetString);
  }
  return targetString.includes(userFilter);
}

function applyFilter(_aiCall: AICall, filter: string, isRegex: boolean) {
  const aiCall = typeCastAiCall(_aiCall);
  if (filter === "") {
    return true;
  }

  if (
    aiCall.prompt.messages.some((m) => passesFilter(m.content, filter, isRegex))
  ) {
    return true;
  }

  if (
    passesFilter(
      aiCall.response.choices.at(0)?.message.content,
      filter,
      isRegex,
    )
  ) {
    return true;
  }

  return false;
}

export default function CotDebuggerPageClientside({
  aiCalls,
}: {
  aiCalls: AICall[];
}) {
  const [filter, setFilter] = useState("");
  const [filterIsRegex, setFilterIsRegex] = useState(true);

  let isRegexValid = true;
  try {
    const regex = new RegExp(filter);
    regex.test("");
  } catch {
    isRegexValid = false;
  }

  return (
    <div className="flex w-full flex-row items-center justify-center">
      <div className="w-[1200px] max-w-full">
        <div className="h-4" />
        <div className="relative">
          <TextInput
            type={"text"}
            className="w-full"
            placeholder={"Filter AI calls by string.includes or regex"}
            value={filter}
            onChange={(ev) => setFilter(ev.currentTarget.value)}
          />
          <Clickable
            className="hover: absolute bottom-0 right-0 top-0 flex items-center justify-center pr-4 text-clickable text-clickablehover"
            onClick={() => setFilterIsRegex(!filterIsRegex)}
          >
            {filterIsRegex ? "Regex" : "string.includes"}
          </Clickable>
        </div>
        {filterIsRegex && !isRegexValid && (
          <div className="my-2 w-full rounded-md border border-[#f2d8d8] bg-[#fff6f6] p-4 text-xl">
            Invalid regex!
          </div>
        )}
        {aiCalls
          .filter((c) => applyFilter(c, filter.trim(), filterIsRegex))
          .map((aiCall) => (
            <div key={aiCall.id} className={cn("py-4")}>
              <AICallDebugView aiCall={aiCall} />
            </div>
          ))}
      </div>
    </div>
  );
}
