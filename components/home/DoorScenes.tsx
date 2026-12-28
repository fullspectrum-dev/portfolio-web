import { Kolam } from "@/components/shared/Kolam";
import styles from "./Doors.module.css";

type Props = { kolamText: string };

function Inside({ kolamText }: Props) {
  return (
    <span className={`on-marigold ${styles.inside}`}>
      <Kolam text={kolamText} rings={3} label="" strokeWidth={15} className={styles.kolam} />
    </span>
  );
}

/** A shop shutter that rolls up. */
export function Shutter({ kolamText }: Props) {
  return (
    <span className={styles.opening} aria-hidden>
      <Inside kolamText={kolamText} />
      <span className={styles.shutter}>
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={styles.slat} />
        ))}
        <span className={styles.rail}>
          <span className={styles.dot} />
          <span className={styles.dot} />
        </span>
      </span>
    </span>
  );
}

/** Two drawn glass doors that swing in on their hinges. */
export function GlassDoor({ kolamText }: Props) {
  return (
    <span className={`${styles.opening} ${styles.deep}`} aria-hidden>
      <Inside kolamText={kolamText} />
      {(["left", "right"] as const).map((side) => (
        <span key={side} className={styles.leaf} data-side={side}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={styles.glint}>
            <path d="M22 52 56 18M22 72 76 18" vectorEffect="non-scaling-stroke" />
          </svg>
          <span className={styles.handle}>
            <span className={styles.dot} />
          </span>
        </span>
      ))}
    </span>
  );
}
