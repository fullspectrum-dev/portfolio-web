"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { used } from "@/content/site";
import { useReducedMotion } from "@/lib/media";
import { startList } from "./list-motion";
import styles from "./Used.module.css";

const never = () => () => {};

/**
 * Without JavaScript every name shows its place next to it. With JavaScript
 * the card shows it, and the place stays in the button for screen readers.
 * `data-mode`: "moving" is the endless list, "still" is reduced motion, none is no JavaScript.
 */
export function Used() {
  const [active, setActive] = useState(0);
  const area = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const live = useSyncExternalStore(
    never,
    () => true,
    () => false,
  );
  const reduced = useReducedMotion();
  const moving = live && !reduced;

  useEffect(() => {
    if (!moving || !area.current || !list.current) return;
    return startList(area.current, list.current, setActive);
  }, [moving]);

  // In the moving list the names pass under the mouse, so there list-motion.ts picks the name.
  const pick = (i: number) => () => {
    if (!moving) setActive(i);
  };
  const item = used.items[active];

  return (
    <section data-theme="default" className="page-x section-y grid-main gap-y-10" aria-labelledby="used-title">
      <h2 id="used-title" className="label col-label text-fg-muted" data-reveal="blur">
        ({used.label})
      </h2>

      <div
        ref={area}
        className={styles.window}
        data-used-window=""
        data-mode={live ? (moving ? "moving" : "still") : undefined}
      >
        <ul ref={list} role="list" data-used-list="">
          {used.items.map(({ name, where }, i) => (
            <li key={name}>
              <button
                type="button"
                className={styles.name}
                data-active={i === active}
                data-cube="link"
                onPointerEnter={pick(i)}
                onFocus={pick(i)}
                onClick={pick(i)}
              >
                <span className="h3">{name}</span>{" "}
                <span className={live ? "sr-only" : "small text-fg-secondary"}>{where}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.card} data-theme="dark" data-used-card="" aria-hidden="true">
        {/* The new key starts the fade again. */}
        <div key={active} className={styles.words}>
          <p className="h3 text-accent">{item.name}</p>
          <p className="body">{item.where}</p>
        </div>
      </div>
    </section>
  );
}
