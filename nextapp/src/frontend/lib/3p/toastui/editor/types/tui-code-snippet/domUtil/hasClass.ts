// @ts-nocheck

export default function hasClass(element, ...classNames) {
  return classNames.every((cls) => element.classList.contains(cls));
}
