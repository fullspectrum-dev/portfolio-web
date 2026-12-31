import { hero, site } from "@/content/site";
import { gsap } from "@/lib/motion/gsap";
import { createLiquid } from "./liquid";

/** Runs the timeline only while the element is in the window. */
function whileVisible(element: HTMLElement, timeline: gsap.core.Timeline): () => void {
  const observer = new IntersectionObserver((entries) => {
    const inView = entries[entries.length - 1].isIntersecting;
    timeline.paused(!inView);
    element.toggleAttribute("data-running", inView);
  });
  observer.observe(element);
  return () => {
    observer.disconnect();
    timeline.kill();
    element.removeAttribute("data-running");
  };
}

/** Puts new parts in the element and gives a function that brings the first ones back. */
function fill(element: HTMLElement, ...parts: Node[]): () => void {
  const originals = [...element.childNodes];
  element.replaceChildren(...parts);
  return () => element.replaceChildren(...originals);
}

function part(text: string): HTMLSpanElement {
  const span = document.createElement("span");
  span.textContent = text;
  return span;
}

/** Menu line: 70ms per letter, 35ms to delete, 2.2s wait. */
function typewriter(element: HTMLElement): () => void {
  const lines = site.taglines;
  const text = part(lines[0]);
  const caret = part("");
  caret.className = "motion-caret";
  const restore = fill(element, text, caret);

  const timeline = gsap.timeline({ repeat: -1, paused: true });
  lines.forEach((line, i) => {
    const next = lines[(i + 1) % lines.length];
    const typed = { letters: line.length };
    timeline
      .fromTo(
        typed,
        { letters: line.length },
        {
          letters: 0,
          duration: line.length * 0.035,
          ease: "none",
          immediateRender: false,
          onUpdate: () => void (text.textContent = line.slice(0, Math.round(typed.letters))),
        },
        "+=2.2",
      )
      .fromTo(
        typed,
        { letters: 0 },
        {
          letters: next.length,
          duration: next.length * 0.07,
          ease: "none",
          immediateRender: false,
          onUpdate: () => void (text.textContent = next.slice(0, Math.round(typed.letters))),
        },
      );
  });
  const stop = whileVisible(element, timeline);
  return () => {
    stop();
    restore();
  };
}

/** Hero tool names: a new one every 2s. The two names melt into each other for 0.9s. */
function rotator(element: HTMLElement, melts: boolean): () => void {
  const names = hero.rotator;
  const current = part(names[0]);
  const next = part(names[1]);
  next.style.opacity = "0";
  const restore = fill(element, current, next);
  element.classList.add("motion-swap");
  // At most 5px. Small letters need less, or they are gone in the middle of the change.
  const maxBlur = Math.min(5, parseFloat(getComputedStyle(element).fontSize) * 0.2);
  const liquid = melts ? createLiquid(element, maxBlur) : null;

  let index = 0;
  const change = { progress: 0 };
  const update = () => {
    const { progress } = change;
    const wave = Math.sin(Math.PI * progress);
    const still = wave < 0.001;
    // Both names stay strong in the middle, so their shapes can join.
    const power = liquid ? 0.4 : 1;
    current.style.opacity = String((1 - progress) ** power);
    next.style.opacity = String(progress ** power);
    if (liquid) liquid.set(still ? 0 : maxBlur * wave, still ? 0 : wave);
    else element.style.filter = still ? "" : `blur(${(maxBlur * wave).toFixed(2)}px)`;
  };
  const timeline = gsap.timeline({
    repeat: -1,
    paused: true,
    onRepeat: () => {
      index = (index + 1) % names.length;
      current.textContent = names[index];
      next.textContent = names[(index + 1) % names.length];
      change.progress = 0;
      update();
    },
  });
  timeline.fromTo(
    change,
    { progress: 0 },
    { progress: 1, duration: 0.9, ease: "power2.inOut", immediateRender: false, onUpdate: update },
    1.1,
  );
  const stop = whileVisible(element, timeline);
  return () => {
    stop();
    liquid?.remove();
    element.classList.remove("motion-swap");
    element.style.filter = "";
    restore();
  };
}

/** Phone line of tool names: 35px per second, without an end. */
function marquee(element: HTMLElement): () => void {
  const track = element.firstElementChild as HTMLElement | null;
  if (!track) return () => {};
  const copy = track.cloneNode(true) as HTMLElement;
  copy.setAttribute("aria-hidden", "true");
  copy.inert = true;
  element.append(copy);

  const timeline = gsap.timeline({ repeat: -1, paused: true });
  timeline.fromTo([track, copy], { xPercent: 0 }, { xPercent: -100, duration: track.offsetWidth / 35, ease: "none" });
  const stop = whileVisible(element, timeline);
  return () => {
    stop();
    copy.remove();
    gsap.set(track, { clearProps: "transform" });
  };
}

/** The parts that never stop: menu line, tool names, phone line. `liquid` is for full mode. */
export function startLoops(liquid: boolean): () => void {
  const each = (hook: string, start: (element: HTMLElement) => () => void) =>
    [...document.querySelectorAll<HTMLElement>(`[${hook}]`)].map(start);
  const stops = [
    ...each("data-typewriter", typewriter),
    ...each("data-rotator", (element) => rotator(element, liquid)),
    // The line exists only on phones. On wide screens it has no size.
    ...each("data-marquee", (element) => (element.offsetWidth ? marquee(element) : () => {})),
  ];
  return () => stops.forEach((stop) => stop());
}
