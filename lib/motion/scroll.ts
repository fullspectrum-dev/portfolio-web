import type Lenis from "lenis";

// Smooth scroll, shared by all layers. Without Lenis (phones, reduced motion) the browser scrolls by itself.
type Target = string | number | HTMLElement;

let lenis: Lenis | null = null;
const locks = new Set<string>();

export function setLenis(instance: Lenis | null) {
  lenis = instance;
  if (locks.size) lenis?.stop();
}

export const getLenis = () => lenis;

/** Stops smooth scroll while a dialog or the loader is open. Each owner uses its own key. */
export function lockScroll(key: string) {
  locks.add(key);
  lenis?.stop();
}

export function unlockScroll(key: string) {
  locks.delete(key);
  if (!locks.size) lenis?.start();
}

/** Place in the page without transforms, so a section that is moved by motion still gives the right answer. */
export function pageTop(element: HTMLElement): number {
  let top = 0;
  for (let node: HTMLElement | null = element; node; node = node.offsetParent as HTMLElement | null) {
    top += node.offsetTop;
  }
  return top;
}

/** A duration of 0 jumps. */
export function scrollToTarget(target: Target, duration = 1.1) {
  const element = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (element === null) return;
  const top = typeof element === "number" ? element : pageTop(element);
  if (lenis) {
    lenis.scrollTo(top, duration ? { duration } : { immediate: true, force: true });
    return;
  }
  const calm = !duration || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: calm ? "instant" : "smooth" });
}
