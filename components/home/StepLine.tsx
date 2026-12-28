import styles from "./HowWeWork.module.css";

type Point = [number, number];
type Curve = [Point, Point, Point, Point];

const COUNT = 4;

type Shape = {
  /** From a dot to the line around it. */
  loop: number;
  /** From one dot to the next. */
  gap: number;
  /** How far the line swings out between two dots. */
  swing: number;
  /** How far the line runs on after the last dot. */
  tail: number;
};

/**
 * One open line that loops around each dot, first from below, then from above.
 * `along` runs in the reading direction. The last piece runs on, off the page:
 * looking after the work does not end.
 */
function buildLine({ loop, gap, swing, tail }: Shape) {
  const first = loop + 4;
  const curves: Curve[] = [];
  const middles: number[] = [];
  const diagonal = loop * Math.SQRT2;
  const edge = loop * Math.SQRT1_2;
  const k = loop * 0.5523;
  const arm = k * Math.SQRT1_2;
  let from: Point = [first - loop * 0.35, diagonal + loop * 0.35];

  for (let i = 0; i < COUNT; i++) {
    const x = first + i * gap;
    const s = i % 2 ? -1 : 1; // the side where the line crosses itself
    const cross: Point = [x, s * diagonal];
    curves.push(
      i === 0
        ? [from, from, cross, cross]
        : [from, [from[0] + swing, from[1] - s * swing], [x - swing, s * (diagonal + swing)], cross],
    );
    const right: Point = [x + edge, s * edge];
    const topRight: Point = [x + edge, -s * edge];
    const topLeft: Point = [x - edge, -s * edge];
    const left: Point = [x - edge, s * edge];
    curves.push([cross, cross, right, right]);
    curves.push([right, [right[0] + arm, right[1] - s * arm], [topRight[0] + arm, topRight[1] + s * arm], topRight]);
    middles.push(curves.length);
    curves.push([topRight, [topRight[0] - arm, topRight[1] - s * arm], [topLeft[0] + arm, topLeft[1] - s * arm], topLeft]);
    curves.push([topLeft, [topLeft[0] - arm, topLeft[1] + s * arm], [left[0] - arm, left[1] - s * arm], left]);
    curves.push([left, left, cross, cross]);
    from = cross;
  }
  const end: Point = [first + (COUNT - 1) * gap + tail, 0];
  curves.push([from, [from[0] + swing, from[1] - swing], [end[0] - tail * 0.45, end[1]], end]);

  const lengths = curves.map(curveLength);
  const total = lengths.reduce((a, b) => a + b, 0);
  // How much of the line is drawn when it is halfway around each dot.
  const reached = middles.map((m) => lengths.slice(0, m).reduce((a, b) => a + b, 0) / total);
  return { curves, reached };
}

function curveLength([a, b, c, d]: Curve) {
  const point = (t: number, n: 0 | 1) =>
    (1 - t) ** 3 * a[n] + 3 * (1 - t) ** 2 * t * b[n] + 3 * (1 - t) * t ** 2 * c[n] + t ** 3 * d[n];
  let sum = 0;
  for (let i = 0; i < 24; i++) {
    const [t, u] = [i / 24, (i + 1) / 24];
    sum += Math.hypot(point(u, 0) - point(t, 0), point(u, 1) - point(t, 1));
  }
  return sum;
}

type Props = Shape & { vertical?: boolean; className: string };

export function StepLine({ vertical, className, ...shape }: Props) {
  const { curves, reached } = buildLine(shape);
  const { loop, gap } = shape;
  const print = ([x, y]: Point) => (vertical ? [y, x] : [x, y]).map((n) => n.toFixed(1)).join(" ");
  const d = `M${print(curves[0][0])}` + curves.map(([, b, c, e]) => `C${print(b)} ${print(c)} ${print(e)}`).join("");
  const side = loop * 2.9; // room on both sides of the dots
  const box = vertical ? [-side / 2, 0, side, gap * COUNT] : [0, -side / 2, gap * COUNT, side];
  return (
    <svg viewBox={box.join(" ")} aria-hidden="true" className={`${styles.drawing} ${className}`}>
      {reached.map((part, i) => {
        const along = loop + 4 + i * gap;
        return (
          <circle
            key={part}
            cx={vertical ? 0 : along}
            cy={vertical ? along : 0}
            r={loop * 0.28}
            className={styles.dot}
            style={{ "--at": part.toFixed(4) } as React.CSSProperties}
          />
        );
      })}
      <path d={d} pathLength={1} className={styles.line} />
    </svg>
  );
}
