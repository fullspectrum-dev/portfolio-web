"use client";

import { useEffect, useRef, useState } from "react";
import { process } from "@/content/site";
import { useReducedMotion } from "@/lib/media";
import { ScrollTrigger } from "@/lib/motion/gsap";
import { pageTop, scrollToTarget } from "@/lib/motion/scroll";
import { Accent } from "@/components/ui/Accent";
import { Tag } from "@/components/ui/Tag";
import styles from "./Process.module.css";
import { followSteps, type StepScroll } from "./step-scroll";
import { useStepText } from "./useStepText";

const { steps, small } = process;
const twoDigits = (i: number) => String(i + 1).padStart(2, "0");

/**
 * The five steps. One set of markup, two layouts, chosen by `data-mode` on the track:
 * - "list": all steps under each other. Used on the server, without JavaScript,
 *   with reduced motion, and when the stage is taller than the screen.
 * - "pinned": a sticky stage in a 500vh track. Step i is centred at i / 4 of the way.
 * All step texts stay in the page. `data-active` only changes which one is seen.
 */
export function Steps() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const scroll = useRef<StepScroll>(null);
  const reduced = useReducedMotion();
  const [fits, setFits] = useState(false);
  const [active, setActive] = useState(0);
  const pinned = fits && !reduced;
  /** The step to show after a change from the list to the stage. */
  const nextStep = useRef<number | null>(null);

  // Measure the pinned layout, also while the list is showing.
  useEffect(() => {
    let alive = true;
    let started = false;
    const measure = () => {
      const trackEl = track.current;
      const stageEl = stage.current;
      if (!alive || !trackEl || !stageEl) return;
      const mode = trackEl.dataset.mode;
      trackEl.dataset.mode = "pinned";
      const screen = trackEl.offsetHeight / steps.length;
      const next = stageEl.offsetHeight <= screen + 1;
      trackEl.dataset.mode = mode;
      if (started && next && mode === "list") {
        const middle = window.innerHeight / 2;
        const seen = [...(list.current?.children ?? [])].findIndex((step) => {
          const { top, bottom } = step.getBoundingClientRect();
          return top <= middle && bottom > middle;
        });
        nextStep.current = seen < 0 ? null : seen;
      }
      started = true;
      setFits(next);
    };
    const frame = requestAnimationFrame(measure);
    document.fonts.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
    };
  }, []);

  // The page gets longer or shorter with the layout.
  useEffect(() => {
    if (!pinned) return;
    ScrollTrigger.refresh();
    return () => ScrollTrigger.refresh();
  }, [pinned]);

  useEffect(() => {
    if (!pinned || !track.current || !stage.current) return;
    const listEl = list.current;
    const steering = followSteps(track.current, stage.current, steps.length, setActive);
    scroll.current = steering;
    if (nextStep.current !== null) steering.show(nextStep.current);
    nextStep.current = null;
    return () => {
      scroll.current = null;
      const seen = steering.stop();
      const step = seen === null ? null : listEl?.children[seen];
      // Now the list is on the page. Keep the same step in view.
      if (step instanceof HTMLElement && step.isConnected) scrollToTarget(pageTop(step) - window.innerHeight / 4, 0);
    };
  }, [pinned]);

  useStepText(list, active, pinned);

  return (
    <div ref={track} className={styles.track} data-mode={pinned ? "pinned" : "list"} data-steps-track="">
      <div ref={stage} className={`page-x ${styles.stage}`} data-steps-stage="">
        <p className={`small ${styles.small}`} data-reveal="blur">
          {small}
        </p>

        <div className={styles.numbers} role="group" aria-label={small}>
          {steps.map((step, i) => (
            <button
              key={step.shape}
              type="button"
              className={`small ${styles.number}`}
              data-cube="step"
              data-filled={i <= active}
              aria-current={i === active ? "step" : undefined}
              onClick={() => scroll.current?.goTo(i)}
            >
              <span className={styles.bar} aria-hidden="true">
                <span className={styles.fill} data-step-fill="" />
              </span>
              {twoDigits(i)}
              <span className="sr-only">{step.title.replaceAll("*", "")}</span>
            </button>
          ))}
        </div>

        <div className={styles.shape} data-dot-shape="" data-shape={steps[active].shape} aria-hidden="true" />

        <ol ref={list} className={styles.steps} role="list">
          {steps.map((step, i) => (
            <li key={step.shape} className={styles.step} data-step="" data-active={i === active}>
              <div className={styles.head} data-step-head="">
                <p className={`small ${styles.stepNo}`} aria-hidden="true">
                  {twoDigits(i)}
                </p>
                <h3 className="h2">
                  <Accent text={step.title} />
                </h3>
              </div>
              <p className={`body-l ${styles.body}`} data-step-body="">{step.body}</p>
              <div className={styles.meta}>
                <p className="flex flex-wrap gap-2" data-step-tags="">
                  {step.tags.map((tag, n) => (
                    <Tag key={tag} filled={n === 0}>
                      {tag}
                    </Tag>
                  ))}
                </p>
                <div className={styles.tools} data-step-tools="">
                  <p className="label">Tools:</p>
                  <p className="small">{step.tools.join(", ")}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
