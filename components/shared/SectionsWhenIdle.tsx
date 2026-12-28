"use client";

import { useLayoutEffect } from "react";

/**
 * The page opens fast because the browser skips the layout of sections below the first screen
 * (see [data-section] in globals.css). This lays them out one by one while the phone has nothing else to do.
 */
export function SectionsWhenIdle() {
  useLayoutEffect(() => {
    const waiting = [...document.querySelectorAll<HTMLElement>("main > [data-section]")];
    // A link like /#contact from another page needs the real heights before the page scrolls there.
    if (window.location.hash) {
      for (const section of waiting) section.dataset.ready = "";
      return;
    }
    let stopped = false;
    const later = (work: () => void) =>
      "requestIdleCallback" in window ? requestIdleCallback(work) : setTimeout(work, 60);
    const next = () => {
      const section = waiting.shift();
      if (stopped || !section) return;
      section.dataset.ready = "";
      later(next);
    };
    // New fonts change the layout, so wait for them.
    void document.fonts.ready.then(() => later(next));
    return () => {
      stopped = true;
    };
  }, []);
  return null;
}
