// @ts-nocheck

export default function forEachOwnProperties(obj, iteratee, context) {
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      iteratee.call(context, obj[key], key, obj);
    }
  }
}
