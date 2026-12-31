"use client";

import { useCallback, useSyncExternalStore } from "react";

/** false on the server and during hydration, then the real value. */
function useMedia(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
export const LIGHT_MODE = "(max-width: 767px), (pointer: coarse)";

export function useReducedMotion(): boolean {
  return useMedia(REDUCED_MOTION);
}

/** Phones and touch screens: no Lenis, liquid filter, WebGL or cube cursor. */
export function useLightMode(): boolean {
  return useMedia(LIGHT_MODE);
}
