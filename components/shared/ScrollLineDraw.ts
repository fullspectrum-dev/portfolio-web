import type { Leg } from "./ScrollLinePlan";

/** Ties the drawing to the scroll position. Returns a function that undoes it. */
export async function drawWithScroll(paths: SVGPathElement[], legs: Leg[], mainTop: number) {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
  gsap.registerPlugin(ScrollTrigger);

  const view = window.innerHeight;
  const end = document.documentElement.scrollHeight - view;
  // Without autoRound: false, GSAP rounds the offset to 0 or 1 and each piece jumps in.
  const timeline = gsap.timeline({ defaults: { ease: "none", autoRound: false } });
  const limit = (v: number) => Math.max(0, Math.min(end, v));

  // The tip of the line stays in the lower half of the screen. A crossing gets more scroll, because it is longer.
  let last = 0;
  const first = limit(mainTop + legs[0].from - view * 0.8);
  legs.forEach((leg, i) => {
    const from = Math.max(last, limit(mainTop + leg.from - view * 0.8) - first);
    const to = Math.max(from + 1, limit(mainTop + leg.to - view * (leg.across ? 0.5 : 0.8)) - first);
    timeline.fromTo(paths[i], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: to - from }, from);
    last = to;
  });

  const total = timeline.duration();
  timeline.progress(Math.max(0, Math.min(1, (window.scrollY - first) / total)));
  const trigger = ScrollTrigger.create({ animation: timeline, start: first, end: first + total, scrub: 0.5 });

  return () => {
    trigger.kill();
    timeline.kill();
  };
}
