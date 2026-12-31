import { lattice, plot, type Dot, type Drawing } from "./dots";

/** Home of each runaway dot, in grid steps from the middle, and where it goes. */
const RUNAWAYS = [
  { home: [-2, 5], by: [1.5, -2.5], bend: -0.7 },
  { home: [0, 3], by: [2.5, -3.5], bend: -0.9 },
  { home: [1, 6], by: [3.5, -2.5], bend: 0.9 },
  { home: [-3, 2], by: [2.5, -5.5], bend: -1.1 },
  { home: [3, 4], by: [1.5, -7.5], bend: 1.2 },
];

/** DriftGuard: a strict grid. A few dots leave their place, and the others make room. */
export const drift: Drawing = (ctx, width, height, palette) => {
  const pitch = Math.sqrt(width * height) / 17.5;
  const grid = lattice(width, height, pitch);
  const [middleX, middleY] = grid.reduce((best, dot) =>
    Math.hypot(dot[0] - width / 2, dot[1] - height / 2) < Math.hypot(best[0] - width / 2, best[1] - height / 2) ? dot : best,
  );
  const reach = height > width ? 1 : 0.62;

  const runaways = RUNAWAYS.map(({ home, by, bend }) => {
    const x = middleX + home[0] * pitch;
    const y = middleY + Math.round(home[1] * reach) * pitch;
    const dx = by[0] * pitch;
    const dy = (Math.round(by[1] * reach - 0.5) + 0.5) * pitch;
    const length = Math.hypot(dx, dy);
    const at = (t: number): [number, number] => {
      const side = Math.sin(Math.PI * t) * bend * pitch * 0.6;
      return [x + dx * t - (dy / length) * side, y + dy * t + (dx / length) * side];
    };
    return { x, y, length, at, end: at(1) };
  });

  const order: Dot[] = [];
  for (const [x, y] of grid) {
    if (runaways.some((dot) => Math.hypot(dot.x - x, dot.y - y) < 1)) continue;
    let [moveX, moveY, heat] = [0, 0, 0];
    for (const { end, x: homeX, y: homeY } of runaways) {
      const away = Math.hypot(x - end[0], y - end[1]);
      const push = (pitch * 0.42 * Math.exp(-((away / (pitch * 1.35)) ** 2))) / away;
      moveX += (x - end[0]) * push;
      moveY += (y - end[1]) * push;
      heat += Math.exp(-((Math.hypot(x - homeX, y - homeY) / (pitch * 3.2)) ** 2));
    }
    order.push([x + moveX, y + moveY, pitch * (0.09 + 0.15 * Math.min(heat, 1.15))]);
  }

  const trail: Dot[] = [];
  ctx.strokeStyle = palette.strong;
  ctx.lineWidth = Math.max(1, pitch * 0.035);
  for (const { x, y, at, length } of runaways) {
    ctx.beginPath();
    ctx.arc(x, y, pitch * 0.24, 0, Math.PI * 2);
    ctx.stroke();
    const steps = Math.round(length / (pitch * 0.26));
    for (let i = 2; i < steps - 1; i++) trail.push([...at(i / steps), pitch * (0.025 + 0.045 * (i / steps))]);
  }

  plot(ctx, palette.strong, order);
  plot(ctx, palette.accent, [...trail, ...runaways.map(({ end }): Dot => [...end, pitch * 0.33])]);
};
