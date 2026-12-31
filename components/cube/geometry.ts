import { projectCube, S_BOTTOM, S_ENDS, S_TOP, THIN_EDGES, WEIGHTS, type Point } from "@/lib/cube-logo";

/** The logo files in public/brand are 256 units wide with a cube radius of 100. */
export const BOX = 256;
const RADIUS = 100;
/** Cube radius for a logo box of this width. */
export const radiusOf = (box: number) => (box * RADIUS) / BOX;

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
/** How far `value` is on the way from `start` to `end`, 0 to 1. */
export const part = (value: number, start: number, end: number) => clamp((value - start) / (end - start));

export type MarkView = {
  size: number;
  yaw?: number;
  pitch?: number;
  /** 0 = normal line weights, 1 = the weights for under 40px. */
  small?: number;
  /** Loader progress, 0 to 1. */
  progress?: number;
};

const toward = (a: Point, b: Point, amount: number): Point => [mix(a[0], b[0], amount), mix(a[1], b[1], amount)];

const polyline = (points: Point[]) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(3)} ${y.toFixed(3)}`).join("");

/** The first `edges` edges of a line. The last one may be cut. */
function cutLine(points: Point[], edges: number): Point[] {
  if (edges <= 0) return [];
  const whole = Math.min(Math.floor(edges), points.length - 1);
  const line = points.slice(0, whole + 1);
  const rest = edges - whole;
  if (whole < points.length - 1 && rest > 0.001) line.push(toward(points[whole], points[whole + 1], rest));
  return line;
}

/** Grows past 1 and comes back. */
const pop = (t: number) => (t <= 0 ? 0 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2);

/** All SVG values of the S cube for one view. */
export function markShape({ size, yaw = 0, pitch = 0, small = 0, progress = 1 }: MarkView) {
  const corners = projectCube(yaw, pitch, size);

  // Thin edges one after another, 0 to 35%.
  const thin = THIN_EDGES.map(([from, to], i) => {
    const drawn = part(progress, i * 0.05, i * 0.05 + 0.1);
    return drawn ? polyline([corners[from], toward(corners[from], corners[to], drawn)]) : "";
  }).join("");

  // The S in one stroke, 25 to 70%: three edges at the front, then three at the back.
  const stroke = part(progress, 0.25, 0.7) * 6;
  const split = Math.hypot(corners.N[0] - corners.F[0], corners.N[1] - corners.F[1]) > size * 0.004;
  const s =
    stroke === 6 && !split
      ? polyline([...S_TOP, ...S_BOTTOM.slice(1)].map((name) => corners[name]))
      : polyline(cutLine(S_TOP.map((name) => corners[name]), stroke)) +
        polyline(cutLine(S_BOTTOM.map((name) => corners[name]), stroke - 3));

  const weight = (key: keyof typeof WEIGHTS.normal) => mix(WEIGHTS.normal[key], WEIGHTS.small[key], small);
  const square = weight("square") * size * pop(part(progress, 0.7, 0.8));

  return {
    thin,
    thinWidth: (weight("thin") * size).toFixed(3),
    thinOpacity: weight("thinOpacity").toFixed(3),
    s,
    sWidth: (weight("s") * size).toFixed(3),
    squares: S_ENDS.map((name) => ({
      x: (corners[name][0] - square / 2).toFixed(3),
      y: (corners[name][1] - square / 2).toFixed(3),
      width: square.toFixed(3),
    })),
  };
}
