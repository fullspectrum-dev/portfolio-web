"use client";

import { useSyncExternalStore } from "react";

const noUpdates = () => () => {};
const thisYear = () => new Date().getFullYear();

/** Starts with the year of the build, then shows the visitor's year. */
export function Year({ built }: { built: number }) {
  return useSyncExternalStore(noUpdates, thisYear, () => built);
}
