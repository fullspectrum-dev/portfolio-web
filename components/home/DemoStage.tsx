"use client";

import { useState } from "react";
import { demo } from "@/content/home";
import { demoStory } from "@/content/demo";
import { DemoKolam } from "./DemoKolam";
import { DemoStory } from "./DemoStory";
import styles from "./LiveDemo.module.css";

const { steps, back, progress } = demoStory;

function describe(step: number) {
  const { action, message, order } = steps[step];
  const what = message ?? order?.map((o) => `${o.label}: ${o.value}`).join(". ");
  return `${progress(step + 1, steps.length)} ${demo.dots[step]} ${action}. ${what}`;
}

export function DemoStage() {
  const [step, setStep] = useState(0);
  const [moved, setMoved] = useState(false);

  const go = (to: number) => {
    setMoved(true);
    setStep(to);
  };

  return (
    <div className={styles.stage}>
      <DemoKolam step={step} />
      <DemoStory step={step} />
      <div className={styles.controls}>
        <button type="button" className="btn" onClick={() => go((step + 1) % steps.length)}>
          {steps[step].next}
        </button>
        {/* aria-disabled, not disabled: a disabled button would drop the keyboard focus. */}
        <button
          type="button"
          className="btn btn-quiet"
          aria-disabled={step === 0}
          onClick={() => step > 0 && go(step - 1)}
        >
          {back}
        </button>
      </div>
      <p role="status" className="sr-only">
        {moved ? describe(step) : ""}
      </p>
    </div>
  );
}
