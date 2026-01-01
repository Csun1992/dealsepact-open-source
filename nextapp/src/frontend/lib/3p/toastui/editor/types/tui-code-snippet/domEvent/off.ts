// @ts-nocheck

export default function off(element, types, handler) {
  element.removeEventListener(types, handler);
}
