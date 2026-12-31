/** Runs the callback once, when the element comes closer than `margin`. Returns a function that cancels it. */
export function whenNear(element: Element, margin: string, run: () => void): () => void {
  const near = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near.disconnect();
      run();
    },
    { rootMargin: margin },
  );
  near.observe(element);
  return () => near.disconnect();
}

/**
 * Waits until the top of the element reaches 88% of the window. When the visitor
 * jumped past it, `passed` runs instead, because nobody sees a reveal there.
 */
export function whenArrived(element: Element, play: () => void, passed: () => void): () => void {
  const arrival = new IntersectionObserver(
    ([entry]) => {
      const above = entry.boundingClientRect.bottom <= 0;
      if (!entry.isIntersecting && !above) return;
      arrival.disconnect();
      if (above) passed();
      else play();
    },
    { rootMargin: "0px 0px -12% 0px" },
  );
  arrival.observe(element);
  return () => arrival.disconnect();
}

/** True when the visitor can already see the element. Then a reveal would only make it blink. */
export function alreadySeen(element: Element): boolean {
  const { top, bottom } = element.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight * 0.88;
}
