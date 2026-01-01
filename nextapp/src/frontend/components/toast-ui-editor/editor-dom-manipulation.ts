import { sectionNumericalIdToHtmlId } from "~/frontend/lib/3p/toastui/editor/src/wysiwyg/nodes/section";

export const EDITOR_PANE_SCROLLVIEW_ID = "editor-scroll-container";
export const getEditorSlideSectionClassName = (id: number) =>
  `slide-for-section-${id}`;

// Rely on global variable to ensure only one animation is running at a time
let currentAnimationFrameId: number | null = null;

const SCROLL_DURATION_MS = 300;
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
export function scrollToSectionId(
  sectionId: number,
  behavior: "smooth" | "instant",
) {
  // If there's already an animation in flight, cancel it:
  if (currentAnimationFrameId !== null) {
    cancelAnimationFrame(currentAnimationFrameId);
    currentAnimationFrameId = null;
  }

  let element = document.getElementById(sectionNumericalIdToHtmlId(sectionId));
  if (element == null) {
    element = document.querySelector(
      "." + getEditorSlideSectionClassName(sectionId),
    );
  }
  if (!element) return;

  const scrollParent = document.getElementById(EDITOR_PANE_SCROLLVIEW_ID);
  if (!scrollParent) return;

  const startTime = performance.now();

  // Starting scroll position of the parent
  const startY = scrollParent.scrollTop;
  // Calculate target position relative to the scroll parent
  const targetOffset =
    element.getBoundingClientRect().top -
    scrollParent.getBoundingClientRect().top;
  const targetY = startY + targetOffset;

  const animateScroll = (currentTime: number) => {
    const elapsed = currentTime - startTime;
    const linearProgress = Math.min(elapsed / SCROLL_DURATION_MS, 1);
    const easedProgress = easeInOutCubic(linearProgress);

    const newY = startY + (targetY - startY) * easedProgress;
    scrollParent.scrollTop = newY;

    // Stop animating if we've reached the end or user wants instant jump
    if (linearProgress < 1 && behavior === "smooth") {
      currentAnimationFrameId = requestAnimationFrame(animateScroll);
    } else {
      // Reset the global animation ID when done
      currentAnimationFrameId = null;
    }
  };

  if (behavior === "instant") {
    // Jump directly to the final scroll position
    animateScroll(startTime + SCROLL_DURATION_MS);
  } else {
    currentAnimationFrameId = requestAnimationFrame(animateScroll);
  }
}
