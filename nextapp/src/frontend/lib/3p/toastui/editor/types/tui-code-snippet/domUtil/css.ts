// @ts-nocheck

export default function css(element, key, value) {
  if (typeof key === "string") {
    element.style[key] = value;
  } else {
    Object.assign(element.style, key);
  }
}
