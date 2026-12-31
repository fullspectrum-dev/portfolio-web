"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useReducedMotion } from "@/lib/media";
import styles from "./Standards.module.css";
import { startLine } from "./line-motion";

const never = () => () => {};

/**
 * The endless line of cards. It is a normal scroll area without JavaScript and with reduced motion.
 * Else it drifts: the copies fill the space behind the real cards and are hidden from
 * screen readers and the keyboard. The arrow keys move it one card at a time.
 */
export function CardLine({ labelledBy, children }: { labelledBy: string; children: ReactNode }) {
  const line = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const [showsPlay, setShowsPlay] = useState(false);
  const [copies, setCopies] = useState(1);
  const hydrated = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  const reduced = useReducedMotion();
  const live = hydrated && !reduced;

  useEffect(() => {
    if (!live || !line.current || !track.current) return;
    return startLine(line.current, track.current, () => paused.current, setCopies);
  }, [live]);

  const toggle = () => {
    paused.current = !paused.current;
    setShowsPlay(paused.current);
  };

  return (
    <div className="relative mt-20 md:mt-32">
      <div
        ref={line}
        className={styles.line}
        role="region"
        aria-labelledby={labelledBy}
        tabIndex={0}
        data-cube="drag"
        data-line=""
        data-live={live || undefined}
      >
        <div ref={track} className={styles.track} data-line-track="">
          <ul className={styles.cards} role="list" data-reveal="group">
            {children}
          </ul>
          {live &&
            Array.from({ length: copies }, (_, i) => (
              <ul key={i} className={styles.cards} aria-hidden="true" inert>
                {children}
              </ul>
            ))}
        </div>
      </div>
      {live && (
        <div className={`page-x ${styles.control}`}>
          <button
            type="button"
            className="label tap cursor-pointer"
            data-cube="link"
            aria-label={showsPlay ? "Play the moving cards" : "Pause the moving cards"}
            onClick={toggle}
          >
            [{showsPlay ? "Play" : "Pause"}]
          </button>
        </div>
      )}
    </div>
  );
}
