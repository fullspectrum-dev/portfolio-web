import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "@/content/home";
import { makeKolam } from "@/lib/kolam";
import styles from "./not-found.module.css";

export const metadata: Metadata = { title: "Page not found" };

const GAP = 0.013;
const kolam = makeKolam("lost line", 3);
const tip = { x: Math.min(...kolam.dots.map((d) => d.x)), y: 0 };

/** How far along the closed path (0 to 1) the point nearest to `target` is. */
function placeOnPath(path: string, target: { x: number; y: number }) {
  const n = (path.match(/-?[\d.]+/g) ?? []).map(Number);
  let [x, y] = n;
  let length = 0;
  let nearest = { distance: Infinity, at: 0 };
  for (let i = 2; i + 5 < n.length; i += 6) {
    const [x0, y0] = [n[i - 2], n[i - 1]];
    for (let step = 1; step <= 12; step++) {
      const t = step / 12;
      const u = 1 - t;
      const point = (axis: 0 | 1, start: number) =>
        u ** 3 * start + 3 * u * u * t * n[i + axis] + 3 * u * t * t * n[i + 2 + axis] + t ** 3 * n[i + 4 + axis];
      const [px, py] = [point(0, x0), point(1, y0)];
      length += Math.hypot(px - x, py - y);
      [x, y] = [px, py];
      const distance = Math.hypot(px - target.x, py - target.y);
      if (distance < nearest.distance) nearest = { distance, at: length };
    }
  }
  return nearest.at / length;
}

// The line opens at the outer side of the last loop, and its dot has rolled out.
const opening = { x: tip.x - 34, y: 0 };

export default function NotFound() {
  const { size, dots, paths } = kolam;
  const place = placeOnPath(paths[0], opening);
  return (
    <main id="main" className={styles.page}>
      <svg viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`} className={`kolam ${styles.kolam}`} aria-hidden="true">
        {dots.map((d) => (
          <circle
            key={`${d.x},${d.y}`}
            cx={d.x}
            cy={d.y}
            r={12}
            className={`kolam-dot ${d.x === tip.x ? styles.lost : ""}`}
          />
        ))}
        <path
          d={paths[0]}
          pathLength={1}
          strokeWidth={13}
          strokeDasharray={`${1 - GAP} ${GAP}`}
          strokeDashoffset={-(place + GAP / 2)}
          className="kolam-line"
        />
      </svg>
      <div className={styles.words}>
        <h1 className="type-giant">{notFound.text}</h1>
        <Link href="/" className="btn">
          {notFound.link}
        </Link>
      </div>
    </main>
  );
}
