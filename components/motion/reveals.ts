import { gsap } from "@/lib/motion/gsap";
import { onIntroDone } from "@/lib/motion/intro";
import { isGateLate, openGate } from "./gate";
import { createLiquid } from "./liquid";
import { splitText } from "./split";

const FONT_LIMIT = 2; // seconds
const INTRO_LIMIT = 6;
const HERO_DELAY: Record<string, number> = { liquid: 0, blur: 0.4, group: 0.7 };
const BLUR_FROM = { opacity: 0, y: 16, filter: "blur(12px)" };
const BLUR_TO = { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "power3.out", stagger: 0.05 };

/** Elements that are already shown. They never play again, also after a change of mode. */
const shown = new WeakSet<Element>();

const wait = (seconds: number) => new Promise<void>((resolve) => setTimeout(resolve, seconds * 1000));

/** The canvas layer reveals the project pictures. */
const isCanvasPicture = (element: HTMLElement) => {
  const marks = "[data-picture-mask]";
  return element.dataset.reveal === "picture" && (element.matches(marks) || element.querySelector(marks) !== null);
};

/** Finds the data-reveal elements and shows each one once, when it comes into the window. */
export function startReveals(liquid: boolean): () => void {
  const waiting = new Set<HTMLElement>();
  const running = new Map<HTMLElement, () => void>();
  const hero = document.querySelector("main > section");
  let stopped = false;

  /** Visible at once, with nothing left behind. */
  function show(element: HTMLElement) {
    waiting.delete(element);
    shown.add(element);
    delete element.dataset.wait;
    running.get(element)?.();
  }

  const showAll = () => [...waiting, ...running.keys()].forEach(show);

  function play(element: HTMLElement, delay = 0) {
    if (!waiting.has(element)) return;
    // After a jump or a reload the text above the window is just there.
    if (element.getBoundingClientRect().bottom <= 0) return show(element);
    waiting.delete(element);
    shown.add(element);
    delete element.dataset.wait;

    const undo: (() => void)[] = [];
    const finish = () => {
      running.delete(element);
      timeline.kill();
      undo.forEach((run) => run());
    };
    const timeline = gsap.timeline({ delay, onComplete: finish });
    running.set(element, finish);

    const kind = element.dataset.reveal;
    if (kind === "picture") {
      timeline.fromTo(element, { opacity: 0 }, { opacity: 1, duration: 1, ease: "power2.out" });
      undo.push(() => gsap.set(element, { clearProps: "opacity" }));
    } else if (kind === "group") {
      const children = [...element.children] as HTMLElement[];
      timeline.fromTo(children, BLUR_FROM, BLUR_TO);
      undo.push(() => {
        // Copies made during the motion took the half-hidden style with them.
        const copies = ([...element.children] as HTMLElement[]).filter((child) => child.style.filter.includes("blur"));
        gsap.set([...children, ...copies], { clearProps: "opacity,transform,filter" });
      });
    } else {
      playText(element, kind === "liquid" || kind === "number", timeline, undo);
    }
  }

  function playText(
    element: HTMLElement,
    isTitle: boolean,
    timeline: gsap.core.Timeline,
    undo: (() => void)[],
  ) {
    const melts = isTitle && liquid;
    const split = splitText(element, melts ? "chars" : "words");
    if (!split) {
      timeline.fromTo(element, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power3.out" });
      undo.push(() => gsap.set(element, { clearProps: "opacity" }));
      return;
    }
    const { pieces, restore } = split;
    undo.push(restore);
    if (!melts) {
      timeline.fromTo(pieces, BLUR_FROM, BLUR_TO);
      return;
    }

    const size = parseFloat(getComputedStyle(element).fontSize);
    const look = { blur: gsap.utils.clamp(6, 28, size * 0.16), melt: 1 };
    const filter = createLiquid(element, look.blur);
    const update = () => filter.set(look.blur, look.melt);
    update();
    undo.push(filter.remove);
    timeline
      .to(look, { blur: 0, duration: 1.5, ease: "power2.out", onUpdate: update }, 0)
      // The contrast goes away softly, so the letters do not jump when the filter ends.
      .to(look, { melt: 0, duration: 0.6, ease: "power1.inOut", onUpdate: update }, 0.9)
      .fromTo(
        pieces,
        { opacity: 0, yPercent: 30, scale: 0.7 },
        {
          opacity: 1,
          yPercent: 0,
          scale: 1,
          duration: 1,
          ease: "power3.out",
          stagger: Math.min(0.035, 0.9 / pieces.length),
        },
        0,
      );

    const value = element.dataset.value ?? "";
    if (element.dataset.reveal !== "number" || !/^\d+$/.test(value) || pieces.length !== value.length) return;
    const counter = { value: 0 };
    const write = () => {
      const digits = String(Math.round(counter.value)).padStart(value.length, "0");
      pieces.forEach((piece, i) => (piece.textContent = digits[i]));
    };
    write();
    timeline.to(counter, { value: Number(value), duration: 1.8, ease: "power3.out", onUpdate: write }, 0);
  }

  // ---------------------------------------------------------------- start

  const gateOpenedLate = isGateLate();
  for (const element of document.querySelectorAll<HTMLElement>("[data-reveal]")) {
    if (shown.has(element) || isCanvasPicture(element)) continue;
    // The visitor can read this already. Do not take it away again.
    if (gateOpenedLate && element.getBoundingClientRect().top < window.innerHeight) {
      shown.add(element);
      continue;
    }
    waiting.add(element);
    element.dataset.wait = "";
  }
  openGate();

  // The line at which an element starts, in percent of the window. Everything above it counts as "in",
  // so a jump over a section also ends its wait. The footer cannot scroll higher, so it starts at the edge.
  const observers = new Map([88, 85, 98].map((line) => [line, makeObserver(line)]));
  function makeObserver(line: number) {
    return new IntersectionObserver(
      (entries, observer) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          play(target as HTMLElement);
        }
      },
      { rootMargin: `1000000px 0px ${line - 100}% 0px` },
    );
  }

  let cancelIntro = () => {};
  const intro = new Promise<void>((resolve) => {
    cancelIntro = onIntroDone(resolve);
  });
  Promise.all([
    Promise.race([document.fonts.ready, wait(FONT_LIMIT)]),
    Promise.race([intro, wait(INTRO_LIMIT)]),
  ]).then(() => {
    if (stopped) return;
    for (const element of [...waiting]) {
      if (hero?.contains(element)) play(element, HERO_DELAY[element.dataset.reveal ?? ""] ?? 0);
      else {
        const line = element.closest("footer") ? 98 : element.dataset.reveal === "group" ? 85 : 88;
        observers.get(line)?.observe(element);
      }
    }
  });

  /** Tab can reach a link before its text has come in. */
  const onFocus = (event: FocusEvent) => {
    const element = (event.target as Element).closest<HTMLElement>("[data-wait]");
    if (element) show(element);
  };
  // The pieces stand on measured places, so a new width ends the motion.
  let width = window.innerWidth;
  const onResize = () => {
    if (width === window.innerWidth) return;
    width = window.innerWidth;
    [...running.keys()].forEach(show);
  };
  document.addEventListener("focusin", onFocus);
  window.addEventListener("resize", onResize);
  window.addEventListener("beforeprint", showAll);

  return () => {
    stopped = true;
    cancelIntro();
    observers.forEach((observer) => observer.disconnect());
    document.removeEventListener("focusin", onFocus);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("beforeprint", showAll);
    [...running.keys()].forEach(show);
    waiting.forEach((element) => delete element.dataset.wait);
  };
}
