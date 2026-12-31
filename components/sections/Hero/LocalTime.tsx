"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { localTime, zoneOffset } from "./time";

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 30_000);
  return () => clearInterval(timer);
}

/** `IN 10:40 GMT+5:30`. The page is built ahead of time, so the hour is added in the browser. */
export function LocalTime({ className }: { className?: string }) {
  const time = useSyncExternalStore(subscribe, localTime, () => "");
  return (
    <p className={className}>
      <span className="sr-only">Local time: </span>
      {site.country} {time && `${time} `}
      {zoneOffset}
    </p>
  );
}
