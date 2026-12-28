import { demo } from "@/content/home";
import styles from "./LiveDemo.module.css";

const DOT = 122; // from the middle to each dot
const LOOP = 47; // from a dot to the line around it
const WEAVE = 34; // how far past the middle the line swings on its way to the next dot
const CORNERS = [-135, -45, 45, 135]; // Customer, AI, Order book, Owner: clockwise from top left

type Point = [number, number];
const unit = (degrees: number): Point => {
  const a = (degrees * Math.PI) / 180;
  return [Math.cos(a), Math.sin(a)];
};
/** origin + a * p + b * q, rounded so server and browser print the same path */
const at = (o: Point, a = 0, p: Point = [0, 0], b = 0, q: Point = [0, 0]) =>
  `${(o[0] + a * p[0] + b * q[0]).toFixed(1)} ${(o[1] + a * p[1] + b * q[1]).toFixed(1)}`;

/**
 * One closed line that loops around each dot in turn. Every quarter of its length
 * belongs to one dot, so step n of the story is n quarters of the line.
 */
function buildLine() {
  const round = LOOP * 0.5523;
  let d = "";
  for (const corner of CORNERS) {
    const out = unit(corner);
    const side = unit(corner + 90);
    const dot: Point = [out[0] * DOT, out[1] * DOT];
    const before = unit(corner - 45);
    const after = unit(corner + 45);
    const start: Point = [-before[0] * WEAVE, -before[1] * WEAVE];
    const end: Point = [-after[0] * WEAVE, -after[1] * WEAVE];
    if (!d) d = `M${at(start)}`;
    d += `C${at(start, 40, unit(corner + 45))} ${at(dot, LOOP, side, -45, out)} ${at(dot, LOOP, side)}`;
    d += `C${at(dot, LOOP, side, round, out)} ${at(dot, LOOP, out, round, side)} ${at(dot, LOOP, out)}`;
    d += `C${at(dot, LOOP, out, -round, side)} ${at(dot, -LOOP, side, round, out)} ${at(dot, -LOOP, side)}`;
    d += `C${at(dot, -LOOP, side, -45, out)} ${at(end, -40, unit(corner + 135))} ${at(end)}`;
  }
  return `${d}Z`;
}

const line = buildLine();

/** A picture of the story. The words are in the list beside it, so screen readers skip this. */
export function DemoKolam({ step }: { step: number }) {
  return (
    <div aria-hidden="true" className={styles.kolam}>
      {demo.dots.map((name, i) => (
        <span key={name} className={styles.name} data-now={i === step}>
          {name}
        </span>
      ))}
      <svg viewBox="-142 -142 284 284" className={styles.drawing}>
        <path d={line} className={styles.path} />
        <path
          d={line}
          pathLength={1}
          className={styles.line}
          style={{ "--drawn": (step + 1) / CORNERS.length } as React.CSSProperties}
        />
        {CORNERS.map((corner, i) => {
          const [x, y] = unit(corner);
          return (
            <circle
              key={corner}
              cx={(x * DOT).toFixed(1)}
              cy={(y * DOT).toFixed(1)}
              r={11}
              className={styles.dot}
              data-reached={i <= step}
              data-now={i === step}
            />
          );
        })}
      </svg>
    </div>
  );
}
