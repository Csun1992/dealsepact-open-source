// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AsyncFunction<Args extends any[], Return> = (
  ...args: Args
) => Promise<Return>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function withCache<Args extends any[], Return>(
  fn: AsyncFunction<Args, Return>,
) {
  let cachedValue: Return | null = null;

  return async (...args: Args): Promise<Return> => {
    if (cachedValue !== null) {
      return cachedValue;
    }

    cachedValue = await fn(...args);

    return cachedValue;
  };
}
