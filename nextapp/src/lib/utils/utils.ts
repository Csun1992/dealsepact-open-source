import util from "util";

export function deeplog(...args: unknown[]) {
  console.log(
    ...args.map((a) =>
      typeof a === "object"
        ? util.inspect(a, { depth: null, colors: true })
        : a,
    ),
  );
}

export function safeParseInt(str: string | null | undefined) {
  if (str == null) {
    return null;
  }
  try {
    const num = Number.parseInt(str);
    if (Number.isNaN(num)) {
      return null;
    }
    return num;
  } catch {
    return null;
  }
}

export function invariant(
  condition: boolean,
  message: string,
): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

export function assertUnreachable(x: never): never {
  throw new Error(`Unexpected value: ${JSON.stringify(x)}`);
}

export async function sleep(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export function trimSuffix(input: string, suffix: string) {
  if (input.endsWith(suffix)) {
    return input.slice(0, -suffix.length);
  }
  return input;
}

type DebouncedFunction<T extends (...args: unknown[]) => unknown> = (
  ...args: Parameters<T>
) => void;

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  delay: number,
): DebouncedFunction<T> {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      func(...args);
    }, delay);
  };
}

export function ensureSatisfies<T>(input: T): T {
  return input;
}

export async function processInBatches<T>(
  batchSize: number,
  tasks: (() => Promise<T>)[],
): Promise<T[]> {
  const results: T[] = [];
  let index = 0;

  while (index < tasks.length) {
    const batch = tasks.slice(index, index + batchSize);
    const batchResults = await Promise.all(batch.map((task) => task()));
    results.push(...batchResults);
    index += batchSize;
  }

  return results;
}

export async function concurrent<T>(
  maxConcurrency: number,
  tasks: (() => Promise<T>)[],
): Promise<PromiseSettledResult<T>[]> {
  const semaphore = new Semaphore(maxConcurrency);
  const results = await Promise.allSettled(
    tasks.map(async (task) => {
      return await semaphore.withLock(async () => await task());
    }),
  );
  return results;
}

export async function concurrentThrowOnAnyFailure<T>(
  maxConcurrency: number,
  tasks: (() => Promise<T>)[],
): Promise<T[]> {
  const semaphore = new Semaphore(maxConcurrency);
  const results = await Promise.all(
    tasks.map(async (task) => {
      return await semaphore.withLock(async () => await task());
    }),
  );
  return results;
}

export const KILOBYTE_BYTES = 1024;
export const MEGABYTE_BYTES = 1024 * KILOBYTE_BYTES;
export const GIGABYTE_BYTES = 1024 * MEGABYTE_BYTES;

export class Semaphore {
  private permits: number;
  private waitingQueue: (() => void)[];

  constructor(maxPermits: number) {
    this.permits = maxPermits;
    this.waitingQueue = [];
  }

  /**
   * Acquire a permit. Returns a promise that resolves when a permit is available.
   */
  async acquire(): Promise<void> {
    if (this.permits > 0) {
      this.permits -= 1; // Take a permit
      return;
    }

    // Create a promise and add its resolver to the queue
    await new Promise<void>((resolve) => {
      this.waitingQueue.push(resolve);
    });
  }

  /**
   * Release a permit, allowing another waiting task to proceed.
   */
  release(): void {
    if (this.waitingQueue.length > 0) {
      const nextResolver = this.waitingQueue.shift();
      nextResolver!(); // Resolve the next promise in the queue
    } else {
      this.permits += 1; // Return a permit
    }
  }

  /**
   * Execute a function while holding the semaphore.
   * Ensures the semaphore is acquired before execution and released afterward.
   * @param fn - The async function to execute.
   */
  async withLock<T>(fn: () => Promise<T>): Promise<T> {
    await this.acquire();
    try {
      return await fn();
    } finally {
      this.release();
    }
  }

  tryAcquire(): boolean {
    if (this.permits > 0) {
      this.permits -= 1; // Take a permit
      return true;
    }
    return false; // No permits available
  }
}

export function BLock() {
  return new Semaphore(1);
}

export function strTrim(str: string, char: string) {
  let start = 0;
  let end = str.length;

  while (str.startsWith(char, start)) {
    start += char.length;
  }

  while (str.endsWith(char) && end > start) {
    end -= char.length;
  }

  return str.slice(start, end);
}

export function formatError(error: unknown): string {
  if (error instanceof Error) {
    return `Error: ${error.message}\nStack Trace:\n${error.stack ?? "No stack trace available"}`;
  }
  return `Unknown error: ${JSON.stringify(error)}`;
}
