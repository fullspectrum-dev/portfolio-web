// The loader and the first screen talk through this file.
// The cube layer calls finishIntro() when the loader starts to fade, or at once when there is no loader.
export const INTRO_KEY = "intro-seen"; // sessionStorage, "1" after the first visit

let done = false;
const waiting = new Set<() => void>();

export function finishIntro() {
  if (done) return;
  done = true;
  waiting.forEach((run) => run());
  waiting.clear();
}

/** Runs the callback when the loader is gone. Returns a function that cancels it. */
export function onIntroDone(run: () => void): () => void {
  if (done) {
    run();
    return () => {};
  }
  waiting.add(run);
  return () => waiting.delete(run);
}
