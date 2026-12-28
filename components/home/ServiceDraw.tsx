"use client";

import { useEffect, useRef } from "react";
import styles from "./ServiceDraw.module.css";

/**
 * Draws the kolam inside it when it comes into view, and again each time its <details> opens.
 * The finished kolam is the default, so nothing is missing without JavaScript.
 */
export function ServiceDraw({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const details = el.closest("details");
    const wait = () => (el.dataset.draw = "wait");
    let first = true;

    const seen = new IntersectionObserver(
      ([entry]) => {
        if (first && (entry.intersectionRatio === 0 || (details && !details.open))) wait();
        first = false;
        if (entry.isIntersecting && el.dataset.draw === "wait") el.dataset.draw = "run";
      },
      { threshold: 0.25 },
    );
    const onToggle = () => {
      if (!details?.open) wait();
    };
    seen.observe(el);
    details?.addEventListener("toggle", onToggle);
    return () => {
      seen.disconnect();
      details?.removeEventListener("toggle", onToggle);
      delete el.dataset.draw;
    };
  }, []);

  return (
    <div ref={ref} className={`${styles.draw} ${className}`}>
      {children}
    </div>
  );
}
