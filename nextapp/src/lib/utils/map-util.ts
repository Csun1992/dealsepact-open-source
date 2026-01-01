function mapValues<K, V, U>(
  map: Map<K, V>,
  callback: (value: V, key?: K, map?: Map<K, V>) => U,
): Map<K, U> {
  return new Map<K, U>(
    Array.from(map.entries()).map(
      ([key, value]) => [key, callback(value, key, map)] as [K, U],
    ),
  );
}

function groupBy<T, K>(items: T[], keySelector: (item: T) => K): Map<K, T[]> {
  const map = new Map<K, T[]>();
  for (const item of items) {
    const key = keySelector(item);
    const group = map.get(key) ?? [];
    group.push(item);
    map.set(key, group);
  }
  return map;
}

function fromArrays<K extends string | number, V>(
  keys: K[],
  values: V[],
): Map<K, V> {
  if (keys.length !== values.length) {
    throw new Error("Keys and values arrays must have the same length.");
  }
  return new Map<K, V>(keys.map((key, index) => [key, values[index]!]));
}

function fromArray<K extends string | number, V>(
  values: V[],
  keyFunction: (el: V) => K,
): Map<K, V> {
  return new Map<K, V>(values.map((value) => [keyFunction(value), value]));
}

export class DefaultMap<K, V> extends Map<K, V> {
  constructor(private defaultFactory: () => V) {
    super();
  }

  get(key: K): V {
    if (!this.has(key)) {
      this.set(key, this.defaultFactory());
    }
    return super.get(key)!;
  }
}

const MapUtil = {
  groupBy,
  mapValues,
  fromArrays,
  fromArray,
};
export default MapUtil;
