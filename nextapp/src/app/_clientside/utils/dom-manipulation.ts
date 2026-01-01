/**
 * Returns the intersection area rectangle of two DOMRect objects,
 * or null if they don't intersect.
 */
function getIntersectionRect(a: DOMRect, b: DOMRect): DOMRect | null {
  const left = Math.max(a.left, b.left);
  const right = Math.min(a.right, b.right);
  const top = Math.max(a.top, b.top);
  const bottom = Math.min(a.bottom, b.bottom);

  if (right <= left || bottom <= top) {
    return null;
  }

  // We can construct a DOMRect-like object for the intersection
  return new DOMRect(left, top, right - left, bottom - top);
}

/**
 * Given a scroll parent, a list of child elements, and a DOM manipulation handler,
 * preserves the visual position of the "most visibly occupied" child.
 *
 * @param scrollParent The scrolling container (e.g., a div with overflow: auto or scroll).
 * @param children A list of elements in or under scrollParent that you want to track.
 * @param handler A function that manipulates the DOM.
 */
export function preserveMostVisibleChildPosition(
  scrollParent: HTMLElement,
  children: (HTMLElement | Element)[],
  handler: () => void,
): void {
  // Step 1: Get the bounding rect of the scroll parent.
  const scrollParentRect = scrollParent.getBoundingClientRect();

  // Step 2: Gather data for each child: visible area + current offset relative to scrollParent.
  interface ChildMeasurement {
    element: HTMLElement | Element;
    visibleArea: number;
    offsetTopBefore: number;
  }

  const measurements: ChildMeasurement[] = children.map((child) => {
    const childRect = child.getBoundingClientRect();
    const intersectionRect = getIntersectionRect(childRect, scrollParentRect);
    const visibleArea = intersectionRect
      ? intersectionRect.width * intersectionRect.height
      : 0;

    // offsetTopBefore is how far this child is from the top of the scrollParent (in px).
    // We'll use it to compute the difference after the DOM changes.
    const offsetTopBefore = childRect.top - scrollParentRect.top;

    return {
      element: child,
      visibleArea,
      offsetTopBefore,
    };
  });

  // Step 3: Sort children by largest visible area in descending order.
  measurements.sort((a, b) => b.visibleArea - a.visibleArea);

  // Step 4: Run the handler which manipulates the DOM.
  handler();

  // Step 5: Attempt to find the first child in the sorted list that still exists (by ID).
  for (const measurement of measurements) {
    const oldId = measurement.element.id;
    if (!oldId) {
      continue; // If the element doesn't have an ID, skip it.
    }

    const newElement = document.getElementById(oldId);
    if (newElement) {
      // We found the matching element in the updated DOM.

      // Step 6: Adjust scrollParent.scrollTop to keep this element's
      // position the same as before.
      const newRect = newElement.getBoundingClientRect();
      // The new offset from the top of scrollParent (after DOM changes).
      const offsetTopAfter = newRect.top; //  - scrollParentRect.top;

      // Calculate how much the element shifted.
      const delta = offsetTopAfter - measurement.offsetTopBefore;

      // Adjust scrollTop so the element lines up exactly as before.
      // This re-positions scrollParent such that the difference is countered.
      scrollParent.scrollTop += delta;

      break; // Stop after adjusting for the first match.
    }
  }
}

export function getScrollableParent(
  element: HTMLElement | null,
): HTMLElement | null {
  if (element == null) {
    return null;
  }
  const isScrollable = (el: HTMLElement) => {
    const { overflowY } = getComputedStyle(el);
    return overflowY === "auto" || overflowY === "scroll";
  };

  let current: HTMLElement | null = element;
  while (current) {
    if (isScrollable(current)) {
      return current;
    }
    current = current.parentElement;
  }

  return document.scrollingElement as HTMLElement;
}
