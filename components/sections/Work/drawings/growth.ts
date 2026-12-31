import { lattice, plot, type Dot, type Drawing } from "./dots";

const STEEP = 3;
const TIP = 0.87;
const RISE = 0.66;

/** PrepCode: a curve that climbs. Everything under it follows its shape and swells in bands. */
export const growth: Drawing = (ctx, width, height, palette) => {
  const pitch = Math.max(width / 66, 6);
  const tipX = width * TIP;
  const power = (x: number) => Math.exp((STEEP * x) / width);
  const scale = (RISE * height) / (Math.exp(STEEP * TIP) - 1);
  const curve = (x: number) => height * 0.9 - scale * (power(x) - 1);
  const slope = (x: number) => (scale * STEEP * power(x)) / width;
  const tip: Dot = [tipX, curve(tipX), pitch * 1.25];

  const air = lattice(width, height, pitch)
    .filter(([x, y]) => y < curve(x) - pitch * 1.6 && Math.hypot(x - tip[0], y - tip[1]) > pitch * 3)
    .map(([x, y]): Dot => [x, y, pitch * 0.07]);

  // Each column hangs from the curve, so the rows become copies of the curve.
  const field: Dot[] = [];
  const columns = Math.ceil(width / pitch);
  for (let i = 0; i < columns; i++) {
    const x = (width - (columns - 1) * pitch) / 2 + i * pitch;
    const ending = 1 - Math.min(1, Math.max(0, (x - tipX) / (width - tipX))) ** 0.55;
    const first = curve(x) + pitch * 1.25 * Math.hypot(1, slope(x));
    for (let y = first; y < height + pitch; y += pitch) {
      if (Math.hypot(x - tip[0], y - tip[1]) < pitch * 2.6) continue;
      const depth = (y - first) / pitch;
      const band = 0.5 + 0.5 * Math.cos(depth * 0.62);
      const fade = Math.exp(-depth / 24);
      field.push([x, y, pitch * (0.06 + 0.38 * ending * fade * (0.16 + 0.84 * band))]);
    }
  }

  // The curve itself is walked in even steps, not on the grid, so it reads as one line.
  const line: Dot[] = [];
  const lead: Dot[] = [];
  let next = 0;
  let travelled = 0;
  for (let x = 0; x < tipX; x += 0.5) {
    travelled += 0.5 * Math.hypot(1, slope(x));
    if (travelled < next || Math.hypot(x - tip[0], curve(x) - tip[1]) < tip[2] * 1.9) continue;
    const progress = x / tipX;
    (progress > 0.86 ? lead : line).push([x, curve(x), pitch * (0.14 + 0.3 * progress)]);
    next = travelled + pitch * 0.98;
  }

  plot(ctx, palette.quiet, air);
  plot(ctx, palette.strong, [...field, ...line]);
  plot(ctx, palette.accent, [...lead, tip]);
};
