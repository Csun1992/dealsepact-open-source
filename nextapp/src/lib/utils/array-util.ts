type Zipped<T extends unknown[][]> = {
  [K in keyof T]: T[K] extends (infer U)[] ? U : never;
};

export function zip<T extends unknown[][]>(...arrays: T): Zipped<T>[] {
  const minLength = Math.min(...arrays.map((arr) => arr.length));
  return Array.from({ length: minLength }, (_, i) =>
    arrays.map((arr) => arr[i]),
  ) as Zipped<T>[];
}

export function filterNulls<T>(array: (T | null | undefined)[]): T[] {
  const nonNullArray = [];
  for (const el of array) {
    if (el != null) {
      nonNullArray.push(el);
    }
  }
  return nonNullArray;
}

export function notNull<T>(item: T | null | undefined): item is T {
  return item != null;
}

function minBy<T>(array: T[], callback: (element: T) => number): T {
  return array.reduce((minElement, currentElement) => {
    return callback(currentElement) < callback(minElement)
      ? currentElement
      : minElement;
  });
}

function sum(array: number[]): number {
  return array.reduce((total, currentElement) => {
    return total + currentElement;
  }, 0);
}

function shuffle<T>(array: T[]): T[] {
  // Create a copy of the original array using the spread operator.
  const newArray = [...array];

  // Loop over the array from the last element to the second element.
  for (let i = newArray.length - 1; i > 0; i--) {
    // Generate a random index from 0 to i (inclusive).
    const j = Math.floor(Math.random() * (i + 1));

    // Swap the current element with the element at the random index.
    [newArray[i], newArray[j]] = [newArray[j]!, newArray[i]!];
  }

  return newArray;
}

type Comparable = string | number | Date | boolean;
type KeyRequired<T> = T extends Comparable
  ? ((item: T) => Comparable) | undefined
  : (item: T) => Comparable;

function sortAscending<T extends Comparable>(array: T[]): T[];
function sortAscending<T>(array: T[], key: KeyRequired<T>): T[];
function sortAscending<T>(array: T[], key?: (item: T) => Comparable): T[] {
  const _key = key ?? ((x) => x);

  return [...array].sort((a, b) => {
    const aKey = _key(a);
    const bKey = _key(b);

    if (aKey < bKey) return -1;
    if (aKey > bKey) return 1;
    return 0;
  });
}

function sortDescending<T extends Comparable>(array: T[]): T[];
function sortDescending<T>(array: T[], key: (item: T) => Comparable): T[];
function sortDescending<T>(array: T[], key?: (item: T) => Comparable): T[] {
  const _key = key ?? ((x) => x);

  return [...array].sort((a, b) => {
    const aKey = _key(a);
    const bKey = _key(b);

    if (aKey > bKey) return -1;
    if (aKey < bKey) return 1;
    return 0;
  });
}

const ArrayUtil = {
  filterNulls,
  minBy,
  shuffle,
  sortAscending,
  sortDescending,
  sum,
  zip,
};

export default ArrayUtil;
