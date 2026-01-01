import type { InputJsonValue } from "@prisma/client/runtime/library";
import { notNull } from "~/lib/utils/array-util";
import { captureException } from "~/lib/utils/compatible-sentry/sentry";
import { type EventLogData, logArgsToLogString } from "~/lib/utils/logger-util";
import { debounce } from "~/lib/utils/utils";
import { trpcClient } from "~/trpc/react";

interface LoggerOptions {
  storageKey: string; // Key for browser storage
  debouncePeriod: number; // Debounce time in milliseconds
}

class ClientsideLogger {
  private storageKey: string;
  private debouncePeriod: number;
  private logs: EventLogData[] = [];
  private debouncedSend: () => void;

  constructor({ storageKey, debouncePeriod }: LoggerOptions) {
    this.storageKey = storageKey;
    this.debouncePeriod = debouncePeriod;
    this.debouncedSend = debounce(() => this.flushLogs(), this.debouncePeriod);

    // Load and flush logs on startup
    this.loadLogsFromStorage();
    void this.flushLogs();
  }

  private log(
    level: "error" | "log",
    eventKey: string,
    logData: Record<string, InputJsonValue | null | undefined>,
    message: string,
    error?: unknown,
  ): void {
    try {
      this.logs.push({
        eventKey,
        data: logData,
        message,
        eventTime: new Date(),
      });
      this.saveLogsToStorage();
      this.debouncedSend();
      if (level === "error") {
        console.error(eventKey, message, logData, ...[error].filter(notNull));
      } else {
        console.log(eventKey, message, logData);
      }
    } catch (error) {
      console.error("Logger error: Unable to log message", error);
    }
  }

  public error(
    eventKey: string,
    data: {
      error?: unknown;
      logData: Record<string, InputJsonValue | null | undefined>;
    },
    ...args: unknown[]
  ): void {
    const { error, logData } = data;
    const message = logArgsToLogString(...args);
    try {
      captureException(error, { data: { logData, message, eventKey } });
      this.log("error", eventKey, logData, message, error);
    } catch (error) {
      console.error("Logger error: Unable to log message", error);
    }
  }

  public event(
    eventKey: string,
    data: Record<string, InputJsonValue | null | undefined>,
    ...args: unknown[]
  ): void {
    try {
      const message = logArgsToLogString(...args);
      this.log("log", eventKey, data, message);
    } catch (error) {
      console.error("Logger error: Unable to log event", error);
    }
  }

  private saveLogsToStorage(): void {
    if (typeof window === "undefined") {
      return;
    }
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.logs));
    } catch (error) {
      console.error("Logger error: Unable to save logs to storage", error);
    }
  }

  private loadLogsFromStorage(): void {
    if (typeof window === "undefined") {
      return;
    }
    try {
      const storedLogs = localStorage.getItem(this.storageKey);
      if (storedLogs) {
        this.logs = JSON.parse(storedLogs);
      }
    } catch (error) {
      console.error("Logger error: Unable to load logs from storage", error);
    }
  }

  private async flushLogs(): Promise<void> {
    if (this.logs.length === 0) return;

    const logsToSend = [...this.logs];
    try {
      await trpcClient.logs.log.mutate({ logs: logsToSend });
      this.logs = [];
      this.saveLogsToStorage();
    } catch (error) {
      console.error("Logger error: Unable to send logs to server", error);
    }
  }
}

const Logger = new ClientsideLogger({
  storageKey: "cimple-logger",
  debouncePeriod: 5000,
});

export default Logger;
