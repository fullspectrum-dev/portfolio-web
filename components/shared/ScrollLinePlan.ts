import type { Area, Box, Layout } from "./ScrollLineMeasure";

/** One piece of the line. `from` and `to` are the heights where it begins and ends. */
export type Leg = { d: string; from: number; to: number; across: boolean };
export type Plan = { width: number; height: number; legs: Leg[]; dots: { x: number; y: number; r: number }[] };

type Band = { top: number; bottom: number };
/** A row of loops. `at` is where the first one is, 0 to 1. Each goes up or down around its own dot. */
type Weave = { at: number; ups: boolean[] };

const CLEAR = 20; // space between the line and any text
const PHONE = 768;

/** One entry for each gap between sections. Some crossings are plain, so the loops stay special. */
const WEAVES: (Weave | null)[] = [
  { at: 0.5, ups: [true] },
  null,
  { at: 0.34, ups: [false, true] },
  { at: 0.72, ups: [true] },
  null,
];

const n = (v: number) => +v.toFixed(1);
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

const DOT_DISTANCE = 1.47; // same shape as a loop in lib/kolam.ts, in loop radii
const LOOP_HEIGHT = DOT_DISTANCE + 1;
const LEAD = 2.8; // how early the line starts to bend towards a loop
const STEP = 4.6; // from one dot to the next in a row

type Point = { x: number; y: number };

/** The line comes in along `at.y`, goes once around each dot in the row, and leaves along `at.y`. */
function weavePath(at: Point, r: number, way: 1 | -1, ups: boolean[], open = true) {
  const far = DOT_DISTANCE * r;
  const lead = LEAD * r;
  const pull = Math.hypot(r, far) * 0.39 * Math.SQRT1_2;
  const curve = r * 0.55;
  const swing = r * 1.5;
  let d = "";

  ups.forEach((up, i) => {
    const s = up ? -1 : 1;
    const p = (dx: number, dy: number) => `${n(at.x + (dx + i * STEP * r) * way)} ${n(at.y + dy * s)}`;
    if (i === 0) d += `L${p(-lead, 0)}C${p(-lead * 0.5, 0)} ${p(-lead * 0.3, -lead * 0.3)} ${p(0, 0)}`;
    d += `C${p(pull, pull)} ${p(r, far - pull * Math.SQRT2)} ${p(r, far)}`;
    d += `C${p(r, far + curve)} ${p(curve, far + r)} ${p(0, far + r)}`;
    d += `C${p(-curve, far + r)} ${p(-r, far + curve)} ${p(-r, far)}`;
    d += `C${p(-r, far - pull * Math.SQRT2)} ${p(-pull, pull)} ${p(0, 0)}`;
    if (i < ups.length - 1) {
      const next = ups[i + 1] ? -1 : 1;
      d += `C${p(swing, -swing)} ${p(STEP * r - swing, -swing * next * s)} ${p(STEP * r, 0)}`;
    } else if (open) {
      d += `C${p(lead * 0.3, -lead * 0.3)} ${p(lead * 0.5, 0)} ${p(lead, 0)}`;
    }
  });

  const dots = ups.map((up, i) => ({
    x: n(at.x + i * STEP * r * way),
    y: n(at.y + (up ? -far : far)),
    r: n(r * 0.3),
  }));
  return { d, dots };
}

/** From one side to the other inside a band with nothing in it. `turns`: does it bend at the start, and at the end? */
function cross(a: number, b: number, band: Band, weave: Weave | null, turns: [boolean, boolean] = [true, true]) {
  const height = band.bottom - band.top;
  const way = b > a ? 1 : -1;
  const r = weave ? clamp(height * 0.16, 11, 30) : 0;
  const up = weave?.ups.includes(true) ? r * LOOP_HEIGHT : 0;
  const down = weave?.ups.includes(false) ? r * LOOP_HEIGHT : 0;
  const corner = turns.includes(true) ? Math.min(90, height / 2, height - up, height - down, Math.abs(b - a) / 2) : 0;
  const above = Math.max(corner, up);
  const below = Math.max(corner, down);
  const y = band.top + above + (height - above - below) / 2;
  const bend = corner * 0.45; // distance of the curve handles from the corner

  const row = weave && weavePath({ x: a + (b - a) * weave.at, y }, r, way, weave.ups);
  const bendIn = turns[0]
    ? `M${n(a)} ${n(y - corner)}C${n(a)} ${n(y - bend)} ${n(a + way * bend)} ${n(y)} ${n(a + way * corner)} ${n(y)}`
    : `M${n(a)} ${n(y)}`;
  const bendOut = turns[1]
    ? `L${n(b - way * corner)} ${n(y)}C${n(b - way * bend)} ${n(y)} ${n(b)} ${n(y + bend)} ${n(b)} ${n(y + corner)}`
    : `L${n(b)} ${n(y)}`;
  return {
    leg: {
      d: bendIn + (row?.d ?? "") + bendOut,
      from: n(turns[0] ? y - corner : y),
      to: n(turns[1] ? y + corner : y),
      across: true,
    },
    dots: row?.dots ?? [],
  };
}

/** The end: the line comes down from `from`, turns, and stops around its last dot above the contact heading. */
function finish(from: { x: number; dx: number; dy: number }, x: number, band: Band) {
  const r = clamp((band.bottom - band.top) * 0.18, 11, 30);
  const y = band.bottom - r * LOOP_HEIGHT;
  const corner = clamp(y - band.top, 0, 90);
  const way = x > from.x ? 1 : -1;
  const top = y - corner;
  const bend = corner * 0.55;
  const last = weavePath({ x, y }, r, way, [false], false);
  const d =
    `M${n(from.x)} ${n(top)}` +
    `C${n(from.x + from.dx * bend)} ${n(top + from.dy * bend)} ${n(from.x + way * (corner - bend))} ${n(y)} ` +
    `${n(from.x + way * corner)} ${n(y)}${last.d}`;
  return { leg: { d, from: n(top), to: n(y), across: true }, dots: last.dots };
}

const down = (x: number, from: number, to: number): Leg => ({
  d: `M${n(x)} ${n(from)}V${n(to)}`,
  from: n(from),
  to: n(to),
  across: false,
});

const isClear = (boxes: Box[], zone: Box) =>
  !boxes.some((b) => b.left < zone.right && b.right > zone.left && b.top < zone.bottom && b.bottom > zone.top);

/** The empty space between two sections. */
function bandBetween(a: Area, b: Area): Band {
  return {
    top: a.solid ? a.bottom : Math.max(a.top, ...a.boxes.map((x) => x.bottom + CLEAR)),
    bottom: b.solid ? b.top : Math.min(b.bottom, ...b.boxes.map((x) => x.top - CLEAR)),
  };
}

export function makePlan({ width, height, gutter, areas, start }: Layout): Plan {
  const plan: Plan = { width, height, legs: [], dots: [] };
  if (areas.length < 2) return plan;

  const add = (piece: { leg: Leg; dots: Plan["dots"] }) => {
    plan.legs.push(piece.leg);
    plan.dots.push(...piece.dots);
  };
  const boxes = areas.flatMap((a) => (a.solid ? [] : a.boxes));
  const bands = areas.slice(1).map((area, i) => bandBetween(areas[i], area));
  const isUsable = (band: Band) => band.bottom - band.top >= 56;
  const lastX = gutter + 44;
  const lastExit = areas[areas.length - 2].exit;
  // On narrow screens the line of the steps section runs out at the bottom. Go on from that same point.
  const comeOut = lastExit?.side === "bottom" ? lastExit : null;

  if (width < PHONE) {
    // The line leaves the screen on one side and comes back from the same side at the next gap.
    let side = 1;
    bands.forEach((band, i) => {
      if (!isUsable(band)) return;
      const [a, b] = side > 0 ? [-8, width + 8] : [width + 8, -8];
      if (i === bands.length - 1) add(finish(comeOut ?? { x: a, dx: 0, dy: 1 }, comeOut || side > 0 ? width - lastX : lastX, band));
      else add(cross(a, b, band, { at: [0.62, 0.3, 0.7, 0.4][i % 4], ups: [i % 2 === 0] }, [false, false]));
      side = -side;
    });
    return plan;
  }

  const lanes = [gutter / 2, width - gutter / 2];
  const laneIsClear = (lane: number, from: number, to: number) =>
    isClear(boxes, { left: lanes[lane] - 7, right: lanes[lane] + 7, top: from, bottom: to });

  let lane = 1;
  let y: number | null = null;

  if (start) {
    const under = { left: start.x - CLEAR, right: start.x + CLEAR, top: start.bottom + 1, bottom: bands[0].top };
    if (isClear(boxes, under)) {
      // Straight down from the kolam, then to the side in the first gap.
      const c = cross(start.x, lanes[lane], bands[0], null);
      plan.legs.push(down(start.x, start.y, c.leg.from), c.leg);
      y = c.leg.to;
    }
  }

  bands.forEach((band, i) => {
    if (y !== null && y >= band.top) return;
    const isLast = i === bands.length - 1;
    const nextTop = bands[i + 1]?.bottom ?? height;
    const from = y ?? band.top;
    // A section with its own line: go in on one side, and come out where its line runs off the page.
    const exit = areas[i + 1].exit?.side;
    const before = areas[i].exit?.side;
    if (before === "left" || before === "right") lane = before === "left" ? 0 : 1;
    const other = 1 - lane;
    const stay = exit !== undefined && exit === (other === 0 ? "left" : "right");

    if (isLast && isUsable(band)) {
      const c = finish(comeOut ?? { x: lanes[lane], dx: 0, dy: 1 }, comeOut || lane === 0 ? width - lastX : lastX, band);
      plan.legs.push(down(comeOut?.x ?? lanes[lane], Math.max(from, areas[i].bottom), c.leg.from));
      add(c);
    } else if (!isLast && !stay && isUsable(band) && laneIsClear(other, band.top, nextTop)) {
      // With no line above it, the line comes in from the side of the screen.
      const a = y === null ? (lane === 0 ? -8 : width + 8) : lanes[lane];
      const c = cross(a, lanes[other], band, WEAVES[i % WEAVES.length], [y !== null, true]);
      if (y !== null) plan.legs.push(down(lanes[lane], y, c.leg.from));
      add(c);
      lane = other;
      y = c.leg.to;
    } else if (laneIsClear(lane, from, band.bottom)) {
      plan.legs.push(down(lanes[lane], from, band.bottom));
      y = band.bottom;
    } else {
      y = null;
    }
  });
  return plan;
}
