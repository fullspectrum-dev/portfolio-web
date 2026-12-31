"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { splitText, type Split } from "@/components/motion/split";
import { gsap } from "@/lib/motion/gsap";

const FROM = { opacity: 0, y: 16, filter: "blur(12px)" };
const TO = { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "power3.out", stagger: 0.05 };
const ENTER_DELAY = 0.18;

type Motion = { timeline: gsap.core.Timeline; clean: () => void };

/** One step comes in: words of the title and the text, then the tags and the tools box. */
function enter(step: HTMLElement, delay: number): Motion {
  const find = (part: string) => step.querySelector<HTMLElement>(part);
  const tags = [...(find("[data-step-tags]")?.children ?? [])];
  const boxes = [...tags, find("[data-step-tools]")];
  const splits: Split[] = [];
  const timeline = gsap.timeline({ delay });

  [find("[data-step-head] h3"), find("[data-step-body]")].forEach((text, i) => {
    const split = text && splitText(text, "words");
    if (!split) return;
    splits.push(split);
    timeline.fromTo(split.pieces, FROM, TO, i * 0.1);
  });
  timeline.fromTo(boxes, FROM, TO, 0.3);

  return {
    timeline,
    clean() {
      timeline.kill();
      splits.forEach((split) => split.restore());
      gsap.set([step, ...boxes], { clearProps: "opacity,transform,filter" });
    },
  };
}

/** The text change of the pinned stage: the old step leaves up, the new one comes in word by word. */
export function useStepText(list: RefObject<HTMLOListElement | null>, active: number, pinned: boolean) {
  const motions = useRef(new Map<Element, Motion>());
  const shown = useRef<number | null>(null);
  /** true until the stage comes into the window for the first time. */
  const waiting = useRef(false);

  useEffect(() => {
    const listEl = list.current;
    if (!pinned || !listEl) return;
    const running = motions.current;
    let observer: IntersectionObserver | undefined;

    if (listEl.getBoundingClientRect().top > window.innerHeight) {
      waiting.current = true;
      gsap.set(listEl, { opacity: 0 });
      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer?.disconnect();
          waiting.current = false;
          gsap.set(listEl, { clearProps: "opacity" });
          const step = listEl.children[shown.current ?? 0] as HTMLElement;
          play(running, step, enter(step, 0));
        },
        { rootMargin: "0px 0px -12% 0px" },
      );
      observer.observe(listEl);
    }

    // The pieces stand on measured places, so a new width ends the motion.
    let width = window.innerWidth;
    const onResize = () => {
      if (width === window.innerWidth) return;
      width = window.innerWidth;
      cleanAll(running);
    };
    window.addEventListener("resize", onResize);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", onResize);
      waiting.current = false;
      gsap.set(listEl, { clearProps: "opacity" });
      cleanAll(running);
    };
  }, [list, pinned]);

  useLayoutEffect(() => {
    const old = shown.current;
    shown.current = active;
    if (!pinned || waiting.current || old === null || old === active) return;
    const running = motions.current;
    const leaving = list.current?.children[old] as HTMLElement;
    const coming = list.current?.children[active] as HTMLElement;

    // The old step may still be coming in. Its words stay as they are and the whole step leaves.
    const unfinished = running.get(leaving);
    unfinished?.timeline.pause();
    const timeline = gsap
      .timeline()
      .fromTo(
        leaving,
        { opacity: 1, y: 0, filter: "blur(0px)" },
        { opacity: 0, y: -12, filter: "blur(8px)", duration: 0.35, ease: "power2.out" },
      );
    play(running, leaving, {
      timeline,
      clean() {
        timeline.kill();
        unfinished?.clean();
        gsap.set(leaving, { clearProps: "opacity,transform,filter" });
      },
    });

    running.get(coming)?.clean();
    play(running, coming, enter(coming, ENTER_DELAY));
  }, [active, list, pinned]);
}

function play(running: Map<Element, Motion>, step: Element, motion: Motion) {
  running.set(step, motion);
  motion.timeline.eventCallback("onComplete", () => {
    if (running.get(step) === motion) running.delete(step);
    motion.clean();
  });
}

function cleanAll(running: Map<Element, Motion>) {
  running.forEach((motion) => motion.clean());
  running.clear();
}
