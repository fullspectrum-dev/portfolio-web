"use client";

import { useEffect } from "react";
import { LIGHT_MODE, REDUCED_MOTION } from "@/lib/media";
import { followAnchors, holdStartPlace } from "@/lib/motion/anchors";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { GATE_SCRIPT, openGate } from "./gate";
import { startLoops } from "./loops";
import "./motion.css";
import { startReveals } from "./reveals";
import { startSmoothScroll } from "./smooth-scroll";
import { startStacking } from "./stacking";

type Mode = "full" | "light" | "reduced";

const getMode = (): Mode => {
  if (window.matchMedia(REDUCED_MOTION).matches) return "reduced";
  return window.matchMedia(LIGHT_MODE).matches ? "light" : "full";
};

/** Starts everything the mode allows. Returns the function that stops it. */
function startMode(mode: Mode): () => void {
  if (mode === "reduced") {
    openGate();
    return () => {};
  }
  const full = mode === "full";
  const stops = [startReveals(full), startLoops(full)];
  if (full) stops.push(startSmoothScroll(), startStacking());
  return () => stops.forEach((stop) => stop());
}

/** The scroll positions move when the page gets taller, for example when the Process stage gets pinned. */
function watchPageHeight(): () => void {
  let height = document.body.offsetHeight;
  const refresh = gsap.delayedCall(0.2, () => ScrollTrigger.refresh(true)).pause();
  const observer = new ResizeObserver(() => {
    if (height === document.body.offsetHeight) return;
    height = document.body.offsetHeight;
    refresh.restart(true);
  });
  observer.observe(document.body);
  return () => {
    observer.disconnect();
    refresh.kill();
  };
}

/** The shared motion of the page. It finds its targets through data attributes. */
export function MotionLayer() {
  useEffect(() => {
    let mode = getMode();
    let stop = startMode(mode);
    const onChange = () => {
      if (mode === getMode()) return;
      stop();
      mode = getMode();
      stop = startMode(mode);
    };
    const queries = [REDUCED_MOTION, LIGHT_MODE].map((query) => window.matchMedia(query));
    queries.forEach((query) => query.addEventListener("change", onChange));
    const stopAnchors = followAnchors();
    const stopHolding = holdStartPlace();
    const stopWatching = watchPageHeight();
    return () => {
      queries.forEach((query) => query.removeEventListener("change", onChange));
      stopAnchors();
      stopHolding();
      stopWatching();
      stop();
    };
  }, []);

  return <script dangerouslySetInnerHTML={{ __html: GATE_SCRIPT }} />;
}
