"use client";

import { useEffect, useRef } from "react";
import { blocks } from "./drawings/blocks";
import type { Drawing } from "./drawings/dots";
import { drift } from "./drawings/drift";
import { growth } from "./drawings/growth";
import { layers } from "./drawings/layers";

type Picture = { draw: Drawing; alt: string; tone: "ink" | "paper" };

/** One drawing for each project number. `tone` is the background. */
const PICTURES: Record<string, Picture> = {
  "01": { draw: growth, tone: "ink", alt: "Dot drawing of a curve that climbs to one orange dot" },
  "02": { draw: drift, tone: "paper", alt: "Dot drawing of a strict grid where a few orange dots leave their place" },
  "03": { draw: blocks, tone: "ink", alt: "Dot drawing of blocks joined by lines, with one orange block in the middle" },
  "04": { draw: layers, tone: "paper", alt: "Dot drawing of four stacked layers with one orange line through them" },
};

const TONES = {
  ink: { className: "bg-ink", ground: "ink", strong: "paper", quiet: "ink-muted" },
  paper: { className: "bg-paper-raised", ground: "paper-raised", strong: "ink", quiet: "paper-muted" },
};

// In a chosen mode every drawing has the same tone. Dark is one step above the page.
const CHOSEN = {
  light: TONES.paper,
  dark: { ...TONES.ink, ground: "ink-raised" },
};

/** Still drawing for a project without a picture. Fills its parent. */
export function DotPicture({ no }: { no: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const picture = PICTURES[no];

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !picture) return;

    const styles = getComputedStyle(canvas);
    const color = (token: string) => styles.getPropertyValue(`--color-${token}`).trim();
    const root = document.documentElement;

    const paint = () => {
      const chosen = root.dataset.mode;
      const { ground, strong, quiet } = chosen === "light" || chosen === "dark" ? CHOSEN[chosen] : TONES[picture.tone];
      const palette = { ground: color(ground), strong: color(strong), quiet: color(quiet), accent: color("orange") };
      canvas.style.backgroundColor = palette.ground;

      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;
      const density = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      ctx.scale(canvas.width / width, canvas.height / height);
      ctx.fillStyle = palette.ground;
      ctx.fillRect(0, 0, width, height);
      picture.draw(ctx, width, height, palette);
    };
    // The size observer starts only near the screen. It also fires once at the start.
    const size = new ResizeObserver(paint);
    const mode = new MutationObserver(paint);
    mode.observe(root, { attributes: true, attributeFilter: ["data-mode"] });
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        size.observe(canvas);
      },
      { rootMargin: "60% 0px" },
    );
    near.observe(canvas);

    return () => {
      near.disconnect();
      size.disconnect();
      mode.disconnect();
    };
  }, [picture]);

  if (!picture) return null;
  return (
    <canvas ref={ref} role="img" aria-label={picture.alt} className={`block size-full ${TONES[picture.tone].className}`} />
  );
}
