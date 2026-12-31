"use client";

import { useEffect, useRef } from "react";
import { LIGHT_MODE, REDUCED_MOTION } from "@/lib/media";
import { gsap } from "@/lib/motion/gsap";
import { finishIntro } from "@/lib/motion/intro";
import { lockScroll, unlockScroll } from "@/lib/motion/scroll";
import { CubeMark, drawMark } from "./CubeMark";
import { BOX, clamp, mix, part, radiusOf } from "./geometry";
import { logoBox } from "./logo-box";
import { START_MARK, TIMES } from "./timing";

const TURN = Math.PI * 2;
const LEAN_YAW = (12 * Math.PI) / 180;
const LEAN_PITCH = (8 * Math.PI) / 180;
const inOut = gsap.parseEase("power2.inOut");

/** Finished files, 0 to 1. A file that failed counts as finished. */
function readFiles() {
  let used = 0;
  let ready = 0;
  document.fonts.forEach((face) => {
    if (face.status === "unloaded") return;
    used += 1;
    if (face.status !== "loading") ready += 1;
  });
  const fonts = document.fonts.status === "loaded" ? 1 : used ? ready / used : 0;
  const photo = document.querySelector<HTMLImageElement>("main > section:first-of-type picture img")?.complete ?? true;
  return { fonts, photo, progress: fonts * 0.6 + (photo ? 0.4 : 0) };
}

/**
 * The cover, the drawing cube and its flight to the menu.
 * States of `data-intro` on <html>: wait (script not here yet), run, then fly or fade, then removed.
 */
export function Loader() {
  const cover = useRef<HTMLDivElement>(null);
  const mark = useRef<SVGSVGElement>(null);
  const flight = useRef<SVGSVGElement>(null);
  const status = useRef<HTMLSpanElement>(null);
  const percent = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.dataset.intro) {
      finishIntro();
      return;
    }

    const now = () => performance.now();
    const born = performance.getEntriesByName(START_MARK)[0]?.startTime ?? now();
    const age = () => now() - born;

    // Phones and touch: CSS shows and removes the cover by itself.
    if (window.matchMedia(LIGHT_MODE).matches) {
      const timer = window.setTimeout(finishIntro, Math.max(0, TIMES.lightFade - age()));
      return () => window.clearTimeout(timer);
    }

    const calm = window.matchMedia(REDUCED_MOTION);
    const begin = age();
    // Much too late: the style sheet is already taking the cover away.
    if (begin >= TIMES.end - TIMES.fade) {
      finishIntro();
      return;
    }

    // The drawing gets enough time, also when the script came late.
    const drawEnd = Math.max(TIMES.min - 250, Math.min(begin + 1200, TIMES.giveUp));
    const pointer = { x: 0, y: 0 };
    const lean = { x: 0, y: 0 };
    let shown = begin > TIMES.giveUp ? 1 : 0;
    let fullAt = 0;
    let leaving: "fly" | "fade" | null = null;
    /** Time since the fade began. */
    let clock = 0;
    let from = { x: 0, y: 0, width: 0 };

    const onMove = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };

    const stop = () => {
      gsap.ticker.remove(tick);
      window.clearTimeout(limit);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("keydown", onKey);
      unlockScroll("loader");
    };

    const end = () => {
      stop();
      delete root.dataset.intro;
      finishIntro();
    };

    const leave = (withFlight: boolean) => {
      leaving = withFlight ? "fly" : "fade";
      unlockScroll("loader");
      if (withFlight && mark.current) {
        const box = mark.current.getBoundingClientRect();
        from = { x: box.left + box.width / 2, y: box.top + box.height / 2, width: box.width };
        fly();
      }
      root.dataset.intro = leaving;
      finishIntro();
    };

    // Somebody who uses the keyboard should see the focus, so the cover goes at once.
    const onKey = () => {
      if (!leaving) leave(false);
    };

    const draw = () => {
      const { fonts, photo, progress } = readFiles();
      const late = age() > TIMES.giveUp;
      const time = part(age(), begin, drawEnd);
      const target = Math.min(late ? 1 : progress, 1 - (1 - time) ** 1.4);
      const frames = gsap.ticker.deltaRatio(60);

      shown += (target - shown) * (1 - 0.85 ** frames);
      if ((shown > 0.995 && age() >= TIMES.min) || age() > TIMES.full) shown = 1;
      if (shown === 1) fullAt ||= now();

      lean.x += (pointer.x - lean.x) * (1 - 0.9 ** frames);
      lean.y += (pointer.y - lean.y) * (1 - 0.9 ** frames);
      const free = 1 - inOut(part(shown, 0.75, 1));

      drawMark(mark.current!, {
        size: radiusOf(BOX),
        yaw: lean.x * free * LEAN_YAW + (shown === 1 ? 0 : inOut(part(shown, 0.8, 1)) * TURN),
        pitch: -lean.y * free * LEAN_PITCH,
        progress: shown,
      });
      percent.current!.textContent = `${Math.floor(shown * 100)}%`;
      bar.current!.style.transform = `scaleX(${shown})`;
      status.current!.textContent =
        shown === 1 ? "Ready" : fonts < 1 ? "Loading fonts" : photo ? "Loading page" : "Loading photo";
    };

    const fly = () => {
      const logo = logoBox();
      if (!logo) return;
      const to = { x: logo.left + logo.width / 2, y: logo.top + logo.height / 2, width: logo.width };
      const t = inOut(clamp(clock / TIMES.flight));
      // Left first, then up into the menu. The target is read again each frame, so it may move.
      const bend = { x: mix(from.x, to.x, 0.9), y: mix(from.y, to.y, -0.1) };
      const along = (axis: "x" | "y") => (1 - t) ** 2 * from[axis] + 2 * t * (1 - t) * bend[axis] + t * t * to[axis];
      const width = from.width * (to.width / from.width) ** t;
      // The browser can paint the logo one pixel wider than high.
      const height = width * mix(1, logo.height / logo.width, t);
      drawMark(flight.current!, { size: radiusOf(BOX), yaw: t === 1 ? 0 : t * TURN, small: 1 - part(width, 40, 120) });
      flight.current!.style.transform =
        `translate(${along("x") - width / 2}px, ${along("y") - height / 2}px) scale(${width / BOX}, ${height / BOX})`;
    };

    const tick = () => {
      // The timer in IntroScript removes the switch too.
      if (!root.dataset.intro || calm.matches) return end();
      if (leaving) {
        // The page starts its own motion now. After a slow frame the cube goes on from where it was,
        // and only goes faster when the time limit comes near.
        const flying = leaving === "fly";
        const left = (flying ? TIMES.flight : TIMES.fade) - clock;
        const step = Math.min(gsap.ticker.deltaRatio(60) * 16.7, flying ? 34 : Infinity);
        clock += Math.max(step, left - Math.max(0, TIMES.end - TIMES.spare - age()));
        if (left <= 0) return end();
        cover.current!.style.opacity = String(1 - part(clock, 0, TIMES.fade));
        // Ink on the paper cover, then quickly paper on the dark page.
        flight.current!.style.color =
          `color-mix(in srgb, var(--color-paper) ${100 * part(clock, TIMES.fade * 0.4, TIMES.fade * 0.58)}%, var(--color-ink))`;
        if (flying) fly();
        return;
      }
      draw();
      if (fullAt && now() - fullAt >= TIMES.hold) {
        leave(Boolean(logoBox()?.seen) && age() + TIMES.shortFlight <= TIMES.end - TIMES.spare);
      }
    };

    lockScroll("loader");
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("keydown", onKey);
    // Works also when the tab is in the background and no frames run.
    const limit = window.setTimeout(end, Math.max(0, TIMES.end - age()));
    draw();
    root.dataset.intro = "run";
    gsap.ticker.add(tick);
    return stop;
  }, []);

  return (
    <>
      <div ref={cover} className="cube-loader" aria-hidden="true">
        <div className="cube-column">
          <span ref={status} className="label bg-ink px-2 py-1 text-paper">
            Loading fonts
          </span>
          <CubeMark ref={mark} className="cube-drawing" />
          <span ref={percent} className="cube-percent h2">
            0%
          </span>
          <span className="cube-track">
            <span ref={bar} className="cube-bar" />
          </span>
        </div>
      </div>
      <CubeMark ref={flight} className="cube-flight" />
    </>
  );
}
