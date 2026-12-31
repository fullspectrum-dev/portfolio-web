import { gsap } from "@/lib/motion/gsap";
import { getLenis, pageTop, scrollToTarget } from "@/lib/motion/scroll";

export type StepScroll = {
  /** Scrolls there. */
  goTo: (step: number) => void;
  /** Jumps there. */
  show: (step: number) => void;
  /** Ends everything and says which step was on the screen. null outside of the stage. */
  stop: () => number | null;
};

const JUMP_TIME = 1.1; // seconds
const QUIET_TIME = 0.14; // seconds without input before a snap
const QUIET_SPEED = 3; // px per frame
/** A move smaller than this part of a step does not count. */
const SLACK = 0.02;
const INPUTS = ["wheel", "touchstart", "touchmove", "keydown", "pointerdown"];
const inOut = gsap.parseEase("power2.inOut");

/**
 * Connects the page scroll with the steps of the pinned stage. Step i is at i / (count - 1) of the way.
 * Snapping works only with smooth scroll, so not on phones and touch screens.
 */
export function followSteps(
  track: HTMLElement,
  stage: HTMLElement,
  count: number,
  onStep: (step: number) => void,
): StepScroll {
  const last = count - 1;
  const stepSize = () => (track.offsetHeight - stage.offsetHeight) / last;
  const topOf = (step: number) => pageTop(track) + step * stepSize();

  /** The step where the scroll came to rest. null outside of the track. */
  let settled: number | null = null;
  /** The step on the screen now. null outside of the track. */
  let seen: number | null = null;
  let size = stepSize();
  let direction = 0;
  let target = window.scrollY;
  let pressed = false;
  let ownScroll = false;
  let jumping = false;
  let jump: gsap.core.Tween | null = null;

  const update = () => {
    if (jumping) return;
    const place = (window.scrollY - pageTop(track)) / stepSize();
    const step = Math.round(gsap.utils.clamp(0, last, place));
    seen = place > -0.5 && place < last + 0.5 ? step : null;
    onStep(step);
  };

  /** A turned phone or a new window size: stay on the same step. */
  const onResize = () => {
    if (Math.abs(stepSize() - size) < 1) return;
    size = stepSize();
    if (seen !== null) scrollToTarget(topOf(seen), 0);
    update();
  };

  let ownScrollEnds: gsap.core.Tween | undefined;
  /** For this time the page scrolls by itself, not by the visitor. */
  const holdFor = (seconds: number) => {
    ownScroll = true;
    ownScrollEnds?.kill();
    ownScrollEnds = gsap.delayedCall(seconds + 0.05, () => {
      ownScroll = jumping = false;
      update();
      // Looks again, in case something else moved the page in the meantime.
      quiet.restart(true);
    });
  };

  const snap = () => {
    const lenis = getLenis();
    if (!lenis || lenis.isStopped || lenis.isLocked || pressed || ownScroll) return;
    const place = (lenis.targetScroll - pageTop(track)) / stepSize();
    // The visitor leaves the section, or is not in it.
    if (place < 0 || place > last) {
      settled = null;
      return;
    }
    let step = Math.round(place);
    if (settled !== null && Math.abs(place - settled) < 1) {
      step = direction > 0 ? Math.ceil(place - SLACK) : Math.floor(place + SLACK);
    }
    settled = step;
    const distance = Math.abs(topOf(step) - lenis.animatedScroll);
    if (distance < 2) return;
    const duration = gsap.utils.clamp(0.25, 0.6, (distance / stepSize()) * 0.8);
    holdFor(duration);
    lenis.scrollTo(topOf(step), { duration, easing: inOut });
  };
  const quiet = gsap.delayedCall(QUIET_TIME, snap).pause();

  const onScroll = () => {
    update();
    const lenis = getLenis();
    if (!lenis) return;
    const way = Math.sign(lenis.targetScroll - target);
    target = lenis.targetScroll;
    if (ownScroll) return;
    if (way) direction = way;
    if (Math.abs(lenis.velocity) > QUIET_SPEED || !quiet.isActive()) quiet.restart(true);
  };

  /** The visitor is always stronger than a snap or a jump. */
  const onInput = (event: Event) => {
    if (event.type === "pointerdown") pressed = true;
    if (event.type === "wheel" && (event as WheelEvent).ctrlKey) return;
    ownScroll = jumping = false;
    ownScrollEnds?.kill();
    jump?.kill();
    quiet.restart(true);
  };
  const onRelease = () => {
    pressed = false;
    quiet.restart(true);
  };

  const goTo = (step: number) => {
    settled = step;
    jumping = true;
    onStep(step);
    holdFor(JUMP_TIME);
    if (getLenis()) {
      scrollToTarget(topOf(step), JUMP_TIME);
      return;
    }
    const page = { y: window.scrollY };
    jump = gsap.to(page, {
      y: topOf(step),
      duration: JUMP_TIME,
      ease: "power2.inOut",
      onUpdate: () => window.scrollTo({ top: page.y, behavior: "instant" }),
    });
  };

  update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  INPUTS.forEach((name) => window.addEventListener(name, onInput, { capture: true, passive: true }));
  window.addEventListener("pointerup", onRelease);
  window.addEventListener("pointercancel", onRelease);

  return {
    goTo,
    show: (step) => scrollToTarget(topOf(step), 0),
    stop() {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      INPUTS.forEach((name) => window.removeEventListener(name, onInput, { capture: true }));
      window.removeEventListener("pointerup", onRelease);
      window.removeEventListener("pointercancel", onRelease);
      quiet.kill();
      ownScrollEnds?.kill();
      jump?.kill();
      return seen;
    },
  };
}
