import type { Enquiry } from "@/lib/contact";
import styles from "./Contact.module.css";

type Props = {
  field: keyof Enquiry;
  joined: boolean;
  error?: string;
  children: React.ReactNode;
};

// One full turn around the dot.
const loop = "M32 0C32 26 54 26 54 48A22 22 0 1 1 10 48A22 22 0 0 1 54 48C54 70 32 70 32 96";

/** One question is one dot. When it has an answer, the line goes around its dot and on to the next. */
export function ContactQuestion({ field, joined, error, children }: Props) {
  return (
    <div className={styles.question} data-joined={joined}>
      <span className={styles.rail} aria-hidden>
        <svg viewBox="0 0 64 96" className={styles.loop}>
          <circle cx="32" cy="48" r="8" />
          <path className={styles.track} d={loop} />
          <path className={styles.line} d={loop} pathLength={1} />
        </svg>
        <span className={styles.stem} />
      </span>
      <div className={styles.body}>
        {children}
        <p id={`contact-${field}-error`} className={styles.error}>
          {error}
        </p>
      </div>
    </div>
  );
}
