"use client";

import { useEffect, useRef, useState } from "react";
import { type Audience, doors } from "@/content/home";
import { chooseAudience, useAudience } from "@/lib/audience";
import { DoorPoints } from "./DoorPoints";
import styles from "./Doors.module.css";

const audiences: Audience[] = ["local", "startup"];

export function DoorChooser({ scenes }: { scenes: Record<Audience, React.ReactNode> }) {
  const chosen = useAudience();
  const row = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  // The chosen door waits to open until the visitor can see it.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    observer.observe(row.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={row} role="radiogroup" aria-labelledby="doors-heading" className={styles.row}>
        {audiences.map((audience) => {
          const isChosen = chosen === audience;
          return (
            <label key={audience} className={styles.door} data-open={isChosen && seen}>
              <input
                type="radio"
                name="for"
                value={audience}
                checked={isChosen}
                className={styles.input}
                onChange={() => chooseAudience(audience)}
                // A click on the door that is already chosen still puts it in the URL.
                onClick={() => chooseAudience(audience)}
              />
              <span className={styles.sign}>
                <span className={styles.name}>{doors[audience].door}</span>
                <span className={styles.mark} aria-hidden />
              </span>
              {scenes[audience]}
            </label>
          );
        })}
      </div>
      <div className={styles.answers} aria-live="polite">
        {audiences
          .filter((audience) => !chosen || chosen === audience)
          .map((audience) => (
            <DoorPoints key={audience} audience={audience} />
          ))}
      </div>
    </>
  );
}
