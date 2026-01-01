export default function isArray(value: unknown): value is any[] {
  return value instanceof Array;
}
