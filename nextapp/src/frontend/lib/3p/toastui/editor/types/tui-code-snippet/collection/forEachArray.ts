// @ts-nocheck

export default function forEachArray(arr, iteratee, context) {
  for (let i = 0; i < arr.length; i++) {
    iteratee.call(context, arr[i], i, arr);
  }
}
