"use client";

import { useEffect, useRef, useState } from "react";
import { drawWithScroll } from "./ScrollLineDraw";
import { measure } from "./ScrollLineMeasure";
import { makePlan, type Plan } from "./ScrollLinePlan";
import styles from "./ScrollLine.module.css";

const REBUILD_WAIT = 180;

/**
 * One line from the hero kolam to the contact section, behind everything.
 * It measures the page only when the layout changes, never while scrolling.
 */
export function ScrollLine() {
  const root = useRef<HTMLDivElement>(null);
  const [plan, setPlan] = useState<Plan | null>(null);

  useEffect(() => {
    const line = root.current;
    const main = line?.parentElement;
    if (!line || !main) return;
    let timer = 0;

    const build = () => {
      setPlan(makePlan(measure(main)));
      delete line.dataset.moving;
    };
    // Runs before the page is painted, so a section that opens never shows the line in its old place.
    const observer = new ResizeObserver(() => {
      line.dataset.moving = "";
      clearTimeout(timer);
      timer = window.setTimeout(build, REBUILD_WAIT);
    });
    // The line starts below the first screen, so it can wait for the first scroll.
    const watch = () => {
      removeEventListener("scroll", watch);
      observer.observe(main);
      for (const section of main.querySelectorAll("[data-section]")) observer.observe(section);
    };
    if (window.scrollY > 0) watch();
    else addEventListener("scroll", watch, { passive: true });
    return () => {
      removeEventListener("scroll", watch);
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const line = root.current;
    if (!line || !plan?.legs.length) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let undo: (() => void) | undefined;
    let stopped = false;

    const start = async () => {
      removeEventListener("scroll", start);
      if (stopped || still.matches) return;
      const mainTop = line.getBoundingClientRect().top + window.scrollY;
      const stop = await drawWithScroll([...line.querySelectorAll("path")], plan.legs, mainTop);
      if (stopped) stop();
      else undo = stop;
    };
    if (window.scrollY > 0) void start();
    else addEventListener("scroll", start, { passive: true });

    return () => {
      stopped = true;
      removeEventListener("scroll", start);
      undo?.();
    };
  }, [plan]);

  return (
    <div ref={root} className={styles.line} aria-hidden="true">
      {plan && (
        <svg width={plan.width} height={plan.height}>
          {plan.dots.map((dot) => (
            <circle key={`${dot.x},${dot.y}`} cx={dot.x} cy={dot.y} r={dot.r} />
          ))}
          {plan.legs.map((leg) => (
            <path key={leg.d} d={leg.d} pathLength={1} />
          ))}
        </svg>
      )}
    </div>
  );
}
