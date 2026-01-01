export default function inArray(
  value: unknown,
  array: unknown[],
  startIndex = 0,
) {
  return array.indexOf(value, startIndex);
}
