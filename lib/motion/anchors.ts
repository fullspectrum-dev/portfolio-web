import { pageTop, scrollToTarget } from "./scroll";

/** The section behind `#work`. null for the project panels (`#work-01`): those open, they do not scroll. */
function anchorTarget(hash: string): HTMLElement | null {
  if (hash.length < 2) return null;
  const target = document.getElementById(decodeURIComponent(hash.slice(1)));
  return target?.closest("dialog") ? null : target;
}

/** Moves the keyboard and the screen reader to the section, like a normal link does. */
export function focusAnchor(hash: string) {
  const target = anchorTarget(hash);
  if (!target) return;
  const place = target.matches("section, footer") ? (target.querySelector<HTMLElement>("h1, h2") ?? target) : target;
  const added = !place.hasAttribute("tabindex");
  if (added) place.tabIndex = -1;
  // It is a place to start from, not a control, so it gets no frame.
  place.style.outline = "none";
  place.addEventListener(
    "blur",
    () => {
      place.style.outline = "";
      if (added) place.removeAttribute("tabindex");
    },
    { once: true },
  );
  place.focus({ preventScroll: true });
}

/** Scrolls to a section and puts it in the address. A duration of 0 jumps. */
export function scrollToAnchor(hash: string, duration?: number) {
  const target = anchorTarget(hash);
  if (!target) return;
  if (location.hash !== hash) history.pushState(null, "", hash);
  scrollToTarget(target, duration);
}

const SETTLE_TIME = 4000; // ms

/**
 * After a load the page still changes its height: fonts come in and the Process stage gets pinned.
 * Until the visitor does something, this holds the page on the section in the address,
 * or after a reload on the same place in the section that was open.
 */
export function holdStartPlace(): () => void {
  const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  const start = window.scrollY;
  const target = visit?.type === "navigate" ? anchorTarget(location.hash) : null;
  const inWindow = [...document.querySelectorAll<HTMLElement>("main > section, footer")].findLast(
    (section) => pageTop(section) <= start,
  );
  const section = target ?? inWindow;
  if (!section || (!target && !start)) return () => {};
  const offset = target ? 0 : start - pageTop(section);

  const observer = new ResizeObserver(() => scrollToTarget(pageTop(section) + offset, 0));
  observer.observe(document.body);
  const timer = setTimeout(stop, SETTLE_TIME);
  const signs = ["wheel", "touchstart", "pointerdown", "keydown"];
  signs.forEach((sign) => window.addEventListener(sign, stop, { capture: true, passive: true }));

  function stop() {
    observer.disconnect();
    clearTimeout(timer);
    signs.forEach((sign) => window.removeEventListener(sign, stop, { capture: true }));
  }
  return stop;
}

/**
 * Closing a project panel goes one step back in the history. When that step is `#work`, the browser
 * jumps to the top of the section and drops the focus. This keeps both where they were.
 */
function keepPlaceAfterPanel(): () => void {
  let closedAt = -Infinity;
  let leavesPanel = false;

  const onClose = (event: Event) => {
    if (event.target instanceof HTMLDialogElement && event.target.closest("section")) closedAt = performance.now();
  };
  // Runs before the panel closes itself, the next one after it.
  const beforePop = () => {
    leavesPanel = performance.now() - closedAt < 500 || document.querySelector("section dialog[open]") !== null;
  };
  const afterPop = () => {
    if (!leavesPanel || !anchorTarget(location.hash)) return;
    const top = window.scrollY;
    const focused = document.activeElement;
    const restore = () => {
      scrollToTarget(top, 0);
      if (focused instanceof HTMLElement && document.activeElement !== focused) focused.focus({ preventScroll: true });
    };
    window.addEventListener("scroll", restore, { once: true });
    setTimeout(() => window.removeEventListener("scroll", restore), 300);
  };

  document.addEventListener("close", onClose, true);
  window.addEventListener("popstate", beforePop, true);
  window.addEventListener("popstate", afterPop);
  return () => {
    document.removeEventListener("close", onClose, true);
    window.removeEventListener("popstate", beforePop, true);
    window.removeEventListener("popstate", afterPop);
  };
}

/** Smooth scroll for every link to a place in this page. */
export function followAnchors(): () => void {
  const onClick = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href*='#']") : null;
    if (!link || link.target === "_blank" || link.href.split("#")[0] !== location.href.split("#")[0]) return;
    if (!anchorTarget(link.hash)) return;
    event.preventDefault();
    scrollToAnchor(link.hash);
    focusAnchor(link.hash);
  };
  // On window, so every other handler can call preventDefault() first.
  window.addEventListener("click", onClick);
  const stopKeeping = keepPlaceAfterPanel();
  return () => {
    window.removeEventListener("click", onClick);
    stopKeeping();
  };
}
