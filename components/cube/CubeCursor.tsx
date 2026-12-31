"use client";

import { useEffect, useRef } from "react";
import { Arrow } from "@/components/ui/Arrow";
import { projectCube, type Corner, type Point } from "@/lib/cube-logo";
import { gsap } from "@/lib/motion/gsap";
import { onIntroDone } from "@/lib/motion/intro";
import { mix, radiusOf } from "./geometry";

const FULL_MODE = `(min-width: 992px) and (pointer: fine) and (prefers-reduced-motion: no-preference)`;
const TURN = Math.PI * 2;
const DEGREE = Math.PI / 180;

/** Space between a target and its frame, in px. A target without a gap gets no frame. */
const GAPS: Record<string, number> = { button: 3, step: 5, link: 4, picture: 4, row: 6 };
const SIZE = 18;
const DRAG_SIZE = 46;
const BRACKET = 8;
const NEAR_LOGO = 28;
const LEAVE_LOGO = 64;
/** The cube goes to sleep this long after the last mouse move or scroll, in ms. */
const AWAKE = 500;
/** The tilted picture follows the mouse for a moment longer. */
const AWAKE_ROW = 1100;

// The front and the back corners of the cube that share one corner of a flat frame, clockwise from the top left.
const PAIRS: [Corner, Corner][] = [["TL", "BL"], ["T", "F"], ["TR", "BR"], ["N", "B"]];
const FRAME_OF = Object.fromEntries(PAIRS.flatMap((pair, i) => pair.map((name) => [name, i]))) as Record<Corner, number>;
const EDGES: [Corner, Corner][] = PAIRS.flatMap(([front, back], i) => {
  const [nextFront, nextBack] = PAIRS[(i + 1) % 4];
  return [[front, nextFront], [back, nextBack], [front, back]] as [Corner, Corner][];
});

type Box = { x: number; y: number; w: number; h: number; angle: number };

/** Centre, size and tilt of an element, with the gap added. The centre does not change when it is turned. */
function boxOf(element: HTMLElement, tilted: boolean, gap: number): Box {
  const rect = element.getBoundingClientRect();
  let [w, h, angle] = [rect.width, rect.height, 0];
  if (tilted) {
    const matrix = new DOMMatrix(getComputedStyle(element).transform);
    [w, h, angle] = [element.offsetWidth, element.offsetHeight, Math.atan2(matrix.b, matrix.a)];
  }
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, w: w + gap * 2, h: h + gap * 2, angle };
}

/** A 1px line is sharp in the middle of a pixel. */
const sharp = (value: number) => Math.floor(value) + 0.5;

function cornersOf({ x, y, w, h, angle }: Box): Point[] {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sideX, sideY]) => {
    const [px, py] = [(sideX * w) / 2, (sideY * h) / 2];
    if (!angle) return [sharp(x + px), sharp(y + py)];
    return [x + px * cos - py * sin, y + px * sin + py * cos];
  });
}

/** `open` cuts the middle out of each line, so that only its two ends stay. */
function cubeLines(corners: Record<Corner, Point>, open: number): string {
  const line = (a: Point, b: Point) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  const along = (a: Point, b: Point, t: number): Point => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  return EDGES.map(([from, to]) => {
    const [a, b] = [corners[from], corners[to]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const end = mix(0.5, Math.min(0.5, BRACKET / (length || 1)), open);
    return end > 0.499 ? line(a, b) : line(a, along(a, b, end)) + line(along(b, a, end), b);
  }).join("");
}

/** The plain cube that follows the mouse. Desktop with a mouse only. It never takes clicks. */
export function CubeCursor() {
  const svg = useRef<SVGSVGElement>(null);
  const label = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cube = svg.current!;
    const path = cube.firstElementChild!;
    const tag = label.current!;

    const start = () => {
      const mouse = { x: 0, y: 0, inside: false };
      const at = { x: 0, y: 0, yaw: 0.6, pitch: 0.4, size: SIZE / 2, flat: 0, open: 0, alpha: 0, spin: 1 };
      /** Way from the new frame back to the old one. It shrinks to 0, so a frame stays exactly on its target. */
      let gap: Box = { x: 0, y: 0, w: 0, h: 0, angle: 0 };
      let frame: Box | null = null;
      let framed: HTMLElement | null = null;
      let framedKind = "";
      let hit: Element | null = null;
      let inLogo = false;
      let looks = false;
      let blocked = false;
      let lastEvent = 0;
      let awake = false;

      const wake = () => {
        lastEvent = performance.now();
        if (awake) return;
        awake = true;
        gsap.ticker.add(tick);
      };

      const tick = () => {
        const frames = Math.min(4, gsap.ticker.deltaRatio(60));
        const ease = (rate: number) => 1 - (1 - rate) ** frames;
        const still = performance.now() - lastEvent;

        // After a scroll another element can be under the mouse.
        if (looks) {
          looks = false;
          if (mouse.inside) hit = document.elementFromPoint(mouse.x, mouse.y);
          blocked = Boolean(document.querySelector("dialog:modal"));
        }

        const target = hit?.closest<HTMLElement>("[data-cube]") ?? null;
        let kind = target?.dataset.cube ?? "";

        const logoRect = document.getElementById("menu-logo")?.getBoundingClientRect();
        const logo = logoRect && {
          x: logoRect.left + logoRect.width / 2,
          y: logoRect.top + logoRect.height / 2,
          size: radiusOf(logoRect.width),
        };
        const away = logo ? Math.hypot(mouse.x - logo.x, mouse.y - logo.y) : Infinity;
        inLogo = away < (inLogo ? LEAVE_LOGO : NEAR_LOGO);
        if (inLogo) kind = "logo";

        // The frame of a row lies on the tilted picture, when that is open.
        let element = kind in GAPS ? target : null;
        if (kind === "row") {
          const picture = target?.closest("[data-part-rows]")?.parentElement?.querySelector<HTMLElement>("[data-row-picture]");
          element = picture && getComputedStyle(picture).visibility === "visible" ? picture : null;
        }

        const flat = element ? 1 : 0;
        if (element && (element !== framed || kind !== framedKind)) {
          const next = boxOf(element, kind === "row", GAPS[kind]);
          const old = at.flat > 0.02 ? frame : null;
          gap = old
            ? { x: old.x - next.x, y: old.y - next.y, w: old.w - next.w, h: old.h - next.h, angle: old.angle - next.angle }
            : { x: 0, y: 0, w: 0, h: 0, angle: 0 };
          framed = element;
          framedKind = kind;
        }

        const goal = inLogo && logo ? logo : { x: mouse.x, y: mouse.y, size: (kind === "drag" ? DRAG_SIZE : SIZE) / 2 };
        const follow = ease(0.2);
        const movedX = (goal.x - at.x) * follow;
        at.x += movedX;
        at.y += (goal.y - at.y) * follow;
        at.size += (goal.size - at.size) * follow;
        at.flat += (flat - at.flat) * follow;
        at.open += ((framedKind === "link" ? 1 : 0) - at.open) * follow;
        at.spin += ((still > 150 ? 0 : 1) - at.spin) * ease(0.08);

        if (inLogo) {
          at.yaw += (Math.round(at.yaw / TURN) * TURN - at.yaw) * follow;
          at.pitch += (Math.round(at.pitch / TURN) * TURN - at.pitch) * follow;
        } else {
          at.yaw += 0.55 * DEGREE * frames * at.spin + (kind === "drag" ? movedX * 0.03 : 0);
          at.pitch += 0.85 * DEGREE * frames * at.spin;
        }

        // Into the logo: first line up, then go away.
        const arrived = inLogo && logo && Math.hypot(at.x - logo.x, at.y - logo.y) < 3;
        const visible = mouse.inside && !blocked && !arrived;
        at.alpha += ((visible ? 1 : 0) - at.alpha) * ease(0.25);

        let shift = 0;
        if (framed?.isConnected && (flat || at.flat > 0.005)) {
          const next = boxOf(framed, framedKind === "row", GAPS[framedKind]);
          for (const key of Object.keys(gap) as (keyof Box)[]) {
            gap[key] *= 1 - follow;
            if (Math.abs(gap[key]) < 0.002) gap[key] = 0;
            next[key] += gap[key];
          }
          if (frame) shift = Math.abs(next.x - frame.x) + Math.abs(next.y - frame.y) + Math.abs(next.w - frame.w);
          frame = next;
        } else {
          frame = null;
          framed = null;
          framedKind = "";
          at.flat = 0;
        }

        const corners = projectCube(at.yaw, at.pitch, at.size);
        const sides = frame && cornersOf(frame);
        for (const name of Object.keys(corners) as Corner[]) {
          const point = corners[name];
          point[0] += at.x;
          point[1] += at.y;
          if (!sides) continue;
          const side = sides[FRAME_OF[name]];
          point[0] = mix(point[0], side[0], at.flat);
          point[1] = mix(point[1], side[1], at.flat);
        }
        path.setAttribute("d", cubeLines(corners, at.open * at.flat));

        // Dark sections get a paper cube, all others an ink cube.
        const theme = hit?.closest<HTMLElement>("[data-theme]")?.dataset.theme ?? "dark";
        // The visitor's choice wins, except on the orange section.
        const mode = document.documentElement.dataset.mode;
        const dark = theme === "accent" ? false : mode ? mode === "dark" : theme === "dark";
        cube.style.opacity = tag.style.opacity = at.alpha.toFixed(3);
        cube.dataset.on = tag.dataset.on = dark ? "dark" : "light";

        const words = visible && (kind === "row" || kind === "drag") ? kind : "";
        tag.dataset.label = words;
        if (words) {
          let [x, y] = [at.x, at.y + (kind === "drag" ? 48 : 30)];
          if (kind === "row" && frame) {
            // The middle of the lower side of the picture.
            x = mix(x, frame.x - (Math.sin(frame.angle) * frame.h) / 2, at.flat);
            y = mix(y, frame.y + (Math.cos(frame.angle) * frame.h) / 2, at.flat);
          }
          tag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
        }

        // Nothing changes any more: stop, until the next mouse move or scroll.
        const settled =
          still > (kind === "row" ? AWAKE_ROW : AWAKE) &&
          at.spin < 0.01 &&
          shift < 0.05 &&
          Math.hypot(goal.x - at.x, goal.y - at.y) < 0.1 &&
          Math.abs(flat - at.flat) < 0.003 &&
          Math.abs((visible ? 1 : 0) - at.alpha) < 0.01;
        if (settled) sleep();
      };

      const sleep = () => {
        awake = false;
        gsap.ticker.remove(tick);
      };

      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        if (!mouse.inside) {
          // Comes back at the place where the mouse is.
          at.x = event.clientX;
          at.y = event.clientY;
          looks = true;
        }
        mouse.x = event.clientX;
        mouse.y = event.clientY;
        mouse.inside = true;
        hit = event.target as Element;
        wake();
      };

      const onLeave = () => {
        mouse.inside = false;
        wake();
      };

      // Scroll, a new window size, and everything that can open or close a dialog.
      const onChange = () => {
        if (!mouse.inside) return;
        looks = true;
        wake();
      };

      const page = document.documentElement;
      window.addEventListener("pointermove", onMove, { passive: true });
      page.addEventListener("pointerleave", onLeave);
      window.addEventListener("blur", onLeave);
      const changes = ["scroll", "resize", "click", "keyup", "toggle", "close"];
      changes.forEach((name) => window.addEventListener(name, onChange, { capture: true, passive: true }));

      return () => {
        sleep();
        window.removeEventListener("pointermove", onMove);
        page.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("blur", onLeave);
        changes.forEach((name) => window.removeEventListener(name, onChange, { capture: true }));
        cube.style.opacity = tag.style.opacity = "0";
      };
    };

    // Starts after the loader, and only while the window is in full mode.
    const media = gsap.matchMedia();
    const cancel = onIntroDone(() => {
      media.add(FULL_MODE, start);
    });
    return () => {
      cancel();
      media.revert();
    };
  }, []);

  return (
    <>
      <svg ref={svg} className="cube-cursor" fill="none" aria-hidden="true" focusable="false">
        <path stroke="currentColor" />
      </svg>
      <div ref={label} className="cube-label label" aria-hidden="true">
        <span data-for="row">
          Open <Arrow direction="up-right" />
        </span>
        <span data-for="drag">
          <Arrow direction="left" /> Drag <Arrow />
        </span>
      </div>
    </>
  );
}
