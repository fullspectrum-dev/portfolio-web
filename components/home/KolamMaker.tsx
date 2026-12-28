"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ActionLink } from "@/components/shared/ActionLink";
import { Kolam } from "@/components/shared/Kolam";
import { hero } from "@/content/home";
import { labels } from "@/content/labels";
import { site } from "@/content/site";
import { kolamUrl } from "@/lib/contact";
import styles from "./KolamMaker.module.css";
import { cleanName, countLetters, limitName, MAX_LETTERS } from "./businessName";
import { DRAW_SECONDS, STROKE } from "./heroDrawing";
import { saveKolamPicture } from "./kolamPicture";
import { fitName } from "./nameFont";

/** The size of the name in the empty field. */
const EMPTY_FIT = { wide: 6.9, stretch: 100, tall: false };

/** The first kolam comes ready from the server, so the phone does not have to work it out again. */
export function KolamMaker({ firstDrawing }: { firstDrawing: React.ReactNode }) {
  const [value, setValue] = useState("");
  const [drawn, setDrawn] = useState({ name: "", run: 0 });
  const [fit, setFit] = useState(EMPTY_FIT);
  const [spoken, setSpoken] = useState("");
  const [saving, setSaving] = useState<"no" | "yes" | "failed">("no");
  const wait = useRef<number>(undefined);

  const drawNow = (text: string) => {
    window.clearTimeout(wait.current);
    setSaving("no");
    setFit(text ? fitName(text) : EMPTY_FIT);
    setDrawn(({ run }) => ({ name: cleanName(text), run: run + 1 }));
  };

  const change = (text: string) => {
    setValue(text);
    setFit(text ? fitName(text) : EMPTY_FIT);
    setSpoken("");
    window.clearTimeout(wait.current);
    // A space at the end does not change the kolam, so it should not start it again.
    if (cleanName(text) !== drawn.name) wait.current = window.setTimeout(() => drawNow(text), 300);
  };

  useEffect(() => () => window.clearTimeout(wait.current), []);

  // Tell screen readers once, after the visitor has stopped typing.
  useEffect(() => {
    if (!drawn.run) return;
    const timer = window.setTimeout(() => setSpoken(labels.kolam.drawn(drawn.name || site.name)), 1200);
    return () => window.clearTimeout(timer);
  }, [drawn]);

  const drawing = useMemo(
    () =>
      drawn.run === 0 ? (
        firstDrawing
      ) : (
      <Kolam
        key={drawn.run}
        text={drawn.name || site.name}
        draw="load"
        duration={DRAW_SECONDS}
        strokeWidth={STROKE}
      />
    ),
    [drawn, firstDrawing],
  );

  const save = async () => {
    if (saving === "yes") return;
    setSaving("yes");
    try {
      await saveKolamPicture(drawn.name);
      setSaving("no");
    } catch {
      setSaving("failed");
    }
  };

  // Counting Hindi letters loads a slow browser tool, so not for an empty field.
  const letters = value ? countLetters(value) : 0;

  return (
    <div className={styles.maker} style={{ "--stroke": STROKE } as React.CSSProperties}>
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          setSpoken("");
          drawNow(value);
          // On a phone, close the keyboard so the drawing can be seen.
          if (window.matchMedia("(pointer: coarse)").matches) {
            (document.activeElement as HTMLElement | null)?.blur();
          }
        }}
      >
        <label htmlFor="business-name" className={styles.label}>
          {hero.fieldLabel}
        </label>
        <p role="status" className={styles.limit}>
          {letters >= MAX_LETTERS && labels.kolam.full(MAX_LETTERS)}
        </p>
        <div className={styles.field}>
          <input
            id="business-name"
            type="text"
            className={styles.input}
            style={{ "--wide": fit.wide, "--tall": fit.tall ? 0.56 : 0.76, fontStretch: `${fit.stretch}%` } as React.CSSProperties}
            value={value}
            placeholder={site.name}
            autoComplete="organization"
            autoCapitalize="words"
            enterKeyHint="go"
            spellCheck={false}
            onChange={(event) => {
              const text = event.target.value;
              // Hindi keyboards build a letter in steps. Do not cut the text until the letter is done.
              const composing = (event.nativeEvent as InputEvent).isComposing;
              change(composing ? text : limitName(text));
            }}
            onCompositionEnd={(event) => change(limitName(event.currentTarget.value))}
          />
        </div>
        <span className={styles.thread} aria-hidden="true" />
        <button type="submit" className={`btn ${styles.draw}`}>
          {hero.button}
        </button>
      </form>

      <div className={styles.stage} data-line-start>
        <svg viewBox="-570 -570 1140 1140" className={`kolam ${styles.join}`} aria-hidden="true">
          <path d="M0 -534C18.8 -534 34 -518.8 34 -500" strokeWidth={STROKE} className="kolam-line" />
        </svg>
        {drawing}
      </div>

      <div className={styles.actions}>
        {drawn.name && (
          <div className={styles.buttons}>
            <button type="button" className="btn btn-quiet" onClick={save} aria-disabled={saving === "yes"}>
              {hero.save}
            </button>
            <ActionLink quiet href={kolamUrl(drawn.name)}>
              {hero.send}
            </ActionLink>
          </div>
        )}
        <p role="status" className={styles.note}>
          {saving === "failed" && labels.kolam.saveFailed}
        </p>
      </div>

      <p className={`type-medium ${styles.copy}`}>{hero.line}</p>
      <p role="status" className="sr-only">
        {spoken}
      </p>
    </div>
  );
}
