import { type InputJsonValue } from "@prisma/client/runtime/library";
import axios from "axios";
import { prisma } from "~/server/db";
import { type ErrorLogData, logArgsToLogString } from "~/lib/utils/logger-util";
import Sentry from "~/lib/utils/compatible-sentry/sentry";
import {
  AICallAttributionSchema,
  type AICallAttribution,
} from "../api/ai-calls/ai-call-utils";
import OpenAI from "openai";
import { auth } from "../auth";
import { type User } from "next-auth";
import { getAsyncLocalStorageContext } from "./async-local-storage";

async function tryAuth(): Promise<User | null> {
  try {
    const session = await auth();
    return session?.user ?? null;
  } catch {
    try {
      const context = getAsyncLocalStorageContext();
      return context.user;
    } catch {}
    return null;
  }
}

function aiCallAttributionToLoggable(
  _attribution: AICallAttribution | InputJsonValue | null | undefined,
) {
  if (_attribution == null) {
    return null;
  }
  const attributionRes =
    AICallAttributionSchema.partial().safeParse(_attribution);
  if (attributionRes.success === false) {
    return null;
  }
  const attribution = attributionRes.data;
  return {
    userId: attribution?.user?.id ?? null,
    projectId: attribution?.project?.id ?? null,
    chainOfThoughtUuid: attribution.chainOfThoughtUUID ?? null,
  };
}

const MAX_LOG_MESSAGE_LENGTH_CHARS = 4000;
class FlushLogger {
  private logLines: string[];
  constructor() {
    this.logLines = [];
  }

  public log(...args: unknown[]) {
    this.logLines.push(logArgsToLogString(...args));
  }

  private async flushToDB(
    eventKey: string,
    user: User | null,
    otherLogData: ErrorLogData["data"],
  ) {
    const messageFullLength = this.logLines.join("\n");
    const message =
      MAX_LOG_MESSAGE_LENGTH_CHARS == null ||
      messageFullLength.length < MAX_LOG_MESSAGE_LENGTH_CHARS
        ? messageFullLength
        : messageFullLength
            .slice(0, MAX_LOG_MESSAGE_LENGTH_CHARS)
            .concat("...");
    this.logLines = [];
    const { attribution, ...restOfLogData } = otherLogData ?? {};
    await prisma.logEvent.create({
      data: {
        event_type: eventKey,
        user_id: user?.id,
        message,
        data: {
          ...restOfLogData,
          attribution: aiCallAttributionToLoggable(attribution),
        },
      },
    });
    return messageFullLength;
  }

  public async flushError(
    eventKey: string,
    error: unknown,
    otherLogData: ErrorLogData["data"],
  ) {
    const user = await tryAuth();
    const toLog = await this.flushToDB(eventKey, user, otherLogData);
    console.error(toLog);
    Sentry.captureException(error, {
      captureContext: {
        user: { id: user?.id, email: user?.email ?? undefined },
      },
      data: { ...otherLogData, eventKey, message: toLog },
    });
  }

  public async flush(
    eventKey: string,
    otherLogData: Record<string, InputJsonValue | null>,
  ) {
    const session = await tryAuth();
    const toLog = await this.flushToDB(eventKey, session, otherLogData);
    console.log(toLog);
  }
}

async function logError(
  eventKey: string,
  logData: ErrorLogData,
  ...args: unknown[]
) {
  const flush = new FlushLogger();
  const { error, data } = logData;
  const otherLogData = data ?? {};
  flush.log("Error:", eventKey);
  if (axios.isAxiosError(error)) {
    if (args.length > 0) {
      flush.log(...args);
    }
    flush.log(
      `Axios request error: "${error.message}"\n[${error.response?.status ?? "NO_RESPONSE"}] ${error.config?.url}`,
    );
    const responseType = error.response?.config.responseType;
    if (responseType === "text" || responseType === "json") {
      flush.log(error.response?.data);
    }
    if (error.cause) {
      flush.log(error.cause);
    }
  } else if (error instanceof OpenAI.APIError) {
    flush.log(`OpenAI error ${error.name} "${error.message}"`);
  } else {
    flush.log("Unhandled error:", eventKey, error, ...args);
  }

  if (error && typeof error === "object" && "stack" in error) {
    flush.log(error.stack);
  }
  flush.log("Error log data:", JSON.stringify(otherLogData));

  await flush.flushError(eventKey, error, otherLogData);
}

async function logEvent(
  eventKey: string,
  logData: Record<string, InputJsonValue | null>,
  ...args: unknown[]
) {
  const flush = new FlushLogger();
  flush.log(...args);
  await flush.flush(eventKey, logData);
}

function safeLog<Args extends unknown[]>(
  f: (...args: Args) => Promise<void>,
): (...args: Args) => void {
  const safeLogAsync = async (...args: Args) => {
    try {
      await f(...args);
    } catch (error) {
      console.error("An error occured in the logger!", error);
    }
  };

  const safeLogVoid = (...args: Args) => {
    void safeLogAsync(...args);
  };

  return safeLogVoid;
}

const Logger = {
  error: safeLog(logError),
  event: safeLog(logEvent),
};

export default Logger;
