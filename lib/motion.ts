/* Small browser helpers shared by the client components. */

/** True when the visitor has asked their system to reduce motion. */
export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** "smooth" normally, "auto" (an instant jump) for visitors who reduce motion. JS scrolling ignores the CSS rule. */
export function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? "auto" : "smooth";
}

/** Smoothly scrolls to a section by id (instantly for reduced motion). */
export function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior() });
}

/*
 * The polaroid "develops" (fades up) once per visit: on the intro screen if it plays,
 * otherwise in the hero. Remembered for the browser tab session so a reload doesn't replay it.
 */
const PRINT_KEY = "xavier-print-developed";

export function printDeveloped() {
  if (document.documentElement.dataset.printDeveloped === "1") return true;
  try {
    return sessionStorage.getItem(PRINT_KEY) === "1";
  } catch {
    return false;
  }
}

export function markPrintDeveloped() {
  document.documentElement.dataset.printDeveloped = "1";
  try {
    sessionStorage.setItem(PRINT_KEY, "1");
  } catch {}
}

/** Keeps Tab / Shift+Tab inside `root`, wrapping between its first and last controls. Call from a keydown handler. */
export function trapTab(e: KeyboardEvent, root: HTMLElement | null) {
  if (e.key !== "Tab" || !root) return;
  const items = root.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input, textarea, select");
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  const inside = root.contains(document.activeElement);
  if (e.shiftKey && (document.activeElement === first || !inside)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
    e.preventDefault();
    first.focus();
  }
}
