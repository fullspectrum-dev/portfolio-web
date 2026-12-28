"use client";

import { useEffect, useRef } from "react";

// Places and size come from public/brand/logo-on-dark.svg.
const DOTS = [
  { x: 442.5, y: -13.8 },
  { x: 722.85, y: -13.8 },
];
const RADIUS = 13.8;
const REACH = 150; // the pointer is felt this far away
const PUSH = 34; // the most a dot moves
const STIFFNESS = 90;
const DAMPING = 11;

/** The two kumkum dots. They move away from a mouse and spring back. */
export function FooterDots() {
  const group = useRef<SVGGElement>(null);

  useEffect(() => {
    const el = group.current;
    const svg = el?.ownerSVGElement;
    const area = el?.closest("footer");
    if (!el || !svg || !area) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const circles = Array.from(el.children) as SVGCircleElement[];
    const bodies = DOTS.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;
    let last = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      let moving = false;
      bodies.forEach((body, i) => {
        let goalX = 0;
        let goalY = 0;
        if (pointer) {
          const dx = DOTS[i].x - pointer.x;
          const dy = DOTS[i].y - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          const force = Math.max(0, 1 - distance / REACH) ** 1.5 * PUSH;
          goalX = (dx / distance) * force * 0.6; // less sideways, so a dot stays off the letters
          goalY = (dy / distance) * force;
        }
        body.vx += ((goalX - body.x) * STIFFNESS - body.vx * DAMPING) * dt;
        body.vy += ((goalY - body.y) * STIFFNESS - body.vy * DAMPING) * dt;
        body.x += body.vx * dt;
        body.y += body.vy * dt;
        const resting = Math.hypot(goalX - body.x, goalY - body.y) < 0.05 && Math.hypot(body.vx, body.vy) < 0.5;
        if (resting) Object.assign(body, { x: goalX, y: goalY, vx: 0, vy: 0 });
        else moving = true;
        circles[i].style.transform = `translate(${body.x.toFixed(2)}px, ${body.y.toFixed(2)}px)`;
      });
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch" || still.matches) return;
      const box = svg.getBoundingClientRect();
      const view = svg.viewBox.baseVal;
      const scale = view.width / box.width;
      pointer = { x: view.x + (event.clientX - box.left) * scale, y: view.y + (event.clientY - box.top) * scale };
      wake();
    };
    const leave = () => {
      if (!pointer) return;
      pointer = null;
      wake();
    };

    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <g ref={group}>
      {DOTS.map(({ x, y }) => (
        <circle key={x} cx={x} cy={y} r={RADIUS} fill="var(--kumkum)" />
      ))}
    </g>
  );
}
