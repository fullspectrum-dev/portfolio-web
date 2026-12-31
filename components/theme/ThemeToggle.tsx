"use client";

import { useSyncExternalStore, type MouseEvent } from "react";
import { REDUCED_MOTION } from "@/lib/media";
import { THEME_KEY } from "./ThemeScript";
import "./theme.css";

type Mode = "dark" | "light";

// <html data-mode> is the only source. Without it the page has its own mix, and the hero is dark.
const read = (): Mode => (document.documentElement.dataset.mode === "light" ? "light" : "dark");

function watch(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
  return () => observer.disconnect();
}

function apply(mode: Mode) {
  document.documentElement.dataset.mode = mode;
  try {
    localStorage.setItem(THEME_KEY, mode);
  } catch {
    // Storage is blocked: the choice lasts until the page is left.
  }
}

/** Switches the whole page. The new colours spread from the button as a wave of dots. */
export function ThemeToggle() {
  const mode = useSyncExternalStore(watch, read, (): Mode => "dark");
  const next: Mode = mode === "dark" ? "light" : "dark";

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    if (!document.startViewTransition || window.matchMedia(REDUCED_MOTION).matches) {
      apply(next);
      return;
    }
    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    // Far enough that the solid middle of the wave reaches the last corner.
    const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 260;
    root.style.setProperty("--wave-x", `${x}px`);
    root.style.setProperty("--wave-y", `${y}px`);
    root.style.setProperty("--wave-reach", `${reach}px`);
    root.dataset.switching = "";
    document.startViewTransition(() => apply(next)).finished.finally(() => delete root.dataset.switching);
  };

  return (
    <>
      {/* Used by theme.css: drops the soft black shadow of the photo card, which shows on paper. */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id="no-card-shadow" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncA type="linear" slope="3" intercept="-2" />
          </feComponentTransfer>
        </filter>
      </svg>
      <button
      type="button"
      className="theme-toggle tap [@media(scripting:none)]:hidden"
      data-cube="link"
      aria-label={`Switch to ${next} mode`}
      onClick={toggle}
    >
        {/* The icon shows the mode a click leads to: a sun in the dark, a moon in the light. */}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" data-mode={mode}>
          <g data-icon="sun">
            <circle cx="12" cy="12" r="4.5" />
            <path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M19.4 4.6l-2.1 2.1M6.7 17.3l-2.1 2.1" />
          </g>
          <path data-icon="moon" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
        </svg>
      </button>
    </>
  );
}
