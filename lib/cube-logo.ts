// The Sanjay.Dev.ai cube logo as 3D geometry. No dependencies.
// A cube has 12 edges. Six of them, seen from one exact angle, make the letter S.
// yaw = 0 and pitch = 0 is that angle. Any other angle splits the S into two halves.

export type Point = [x: number, y: number];

const K = Math.sqrt(2 / 3);
const Z = -Math.sqrt(1 / 3);
const H = Math.sqrt(3) / 2;
const AXES = [
  [-H * K, -0.5 * K, Z],
  [H * K, -0.5 * K, Z],
  [0, K, Z],
] as const;
const EDGE = 1 / K;

// Corner names: T top, B bottom, L left, R right, N near, F far.
const CORNERS = {
  N: [0, 0, 0], TL: [1, 0, 0], TR: [0, 1, 0], B: [0, 0, 1],
  T: [1, 1, 0], BL: [1, 0, 1], BR: [0, 1, 1], F: [1, 1, 1],
} as const;
export type Corner = keyof typeof CORNERS;

export const S_TOP: Corner[] = ["TR", "T", "TL", "N"];
export const S_BOTTOM: Corner[] = ["F", "BR", "B", "BL"];
export const S_ENDS: Corner[] = ["TR", "BL"];
export const THIN_EDGES: [Corner, Corner][] = [
  ["TR", "BR"], ["TL", "BL"], ["N", "TR"], ["N", "B"], ["F", "T"], ["F", "BL"],
];

/** Screen position of every corner. Angles in radians. `size` is the radius in px. */
export function projectCube(yaw: number, pitch: number, size: number): Record<Corner, Point> {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const out = {} as Record<Corner, Point>;
  for (const name of Object.keys(CORNERS) as Corner[]) {
    let x = 0, y = 0, z = 0;
    AXES.forEach((axis, i) => {
      const k = ((CORNERS[name][i] ?? 0) - 0.5) * EDGE * size;
      x += axis[0] * k;
      y += axis[1] * k;
      z += axis[2] * k;
    });
    const x1 = x * cy + z * sy;
    const z1 = z * cy - x * sy;
    out[name] = [x1, y * cp - z1 * sp];
  }
  return out;
}

export function linePath(points: Record<Corner, Point>, names: readonly Corner[]): string {
  return names.map((n, i) => `${i ? "L" : "M"}${points[n][0].toFixed(2)} ${points[n][1].toFixed(2)}`).join("");
}

/** Line widths, as a share of `size`. */
export const WEIGHTS = {
  normal: { s: 0.15, thin: 0.025, thinOpacity: 0.55, square: 0.27 }, // 40px and bigger
  small: { s: 0.3, thin: 0, thinOpacity: 0, square: 0.42 }, // under 40px
};
