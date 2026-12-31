"use client";

import { useEffect } from "react";
import { fadeOnArrival } from "@/lib/canvas/fade";
import { whenNear } from "@/lib/canvas/near";
import { LIGHT_MODE, REDUCED_MOTION } from "@/lib/media";

type Mode = "full" | "light" | "reduced";
type Cleanup = () => void;

/** Pictures that had their reveal. They do not hide again when the mode changes. */
const revealed = new WeakSet<Element>();

/** Loads a heavy part when it is needed. The cleanup also works while it still loads. */
function lazily<Part>(load: () => Promise<Part>, start: (part: Part) => Cleanup): Cleanup {
  let alive = true;
  let stop: Cleanup = () => {};
  load().then(
    (part) => {
      if (alive) stop = start(part);
    },
    () => {}, // Without the effect the page is still complete.
  );
  return () => {
    alive = false;
    stop();
  };
}

function near(element: Element, margin: string, start: () => Cleanup): Cleanup {
  let stop: Cleanup = () => {};
  const cancel = whenNear(element, margin, () => {
    stop = start();
  });
  return () => {
    cancel();
    stop();
  };
}

/** The process dots. In list mode the box is not displayed, so nothing loads. */
function startDots(mode: Mode): Cleanup[] {
  return [...document.querySelectorAll<HTMLElement>("[data-dot-shape]")].map((host) =>
    near(host, "100% 0px", () =>
      lazily(
        () => import("@/lib/canvas/dot-engine"),
        ({ mountDots }) =>
          mountDots(host, { small: window.matchMedia("(max-width: 767px)").matches, still: mode === "reduced" }),
      ),
    ),
  );
}

function startPictures(mode: Mode): Cleanup[] {
  if (mode === "reduced") return [];
  const loadEffect = () => import("@/lib/canvas/pictures");

  return [...document.querySelectorAll<HTMLElement>("[data-picture-mask]")].flatMap((area) => {
    const source = area.querySelector<HTMLImageElement | HTMLCanvasElement>("img, canvas");
    if (!source || revealed.has(area)) return [];
    return near(area, "80% 0px", () => {
      revealed.add(area);
      if (mode === "light") return fadeOnArrival(area, source);
      return lazily(loadEffect, ({ dissolveOnArrival }) => dissolveOnArrival(area, source));
    });
  });
}

/** Starts the dot shapes and the picture dissolve, and again when the mode changes. */
export function CanvasLayer() {
  useEffect(() => {
    const light = window.matchMedia(LIGHT_MODE);
    const reduced = window.matchMedia(REDUCED_MOTION);
    let cleanups: Cleanup[] = [];

    const stop = () => {
      cleanups.forEach((cleanup) => cleanup());
      cleanups = [];
    };
    const start = () => {
      stop();
      const mode = reduced.matches ? "reduced" : light.matches ? "light" : "full";
      cleanups = [...startPictures(mode), ...startDots(mode)];
    };

    start();
    light.addEventListener("change", start);
    reduced.addEventListener("change", start);
    return () => {
      light.removeEventListener("change", start);
      reduced.removeEventListener("change", start);
      stop();
    };
  }, []);

  return null;
}
