/**
 * Kolam generator for Sanjay.Dev.ai
 * One text in, one kolam out. Same text always gives the same drawing.
 * No libraries, no network, no Math.random.
 */
export type Kolam = {
  /** closed SVG paths, one for each line in the drawing */
  paths: string[];
  /** the dots the line goes around */
  dots: { x: number; y: number }[];
  /** side of the square viewBox; the centre is 0,0 */
  size: number;
  seed: number;
};

const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]] as const; // right, down, left, up

export function hash(text: string): number {
  let h = 2166136261;
  for (const ch of text.trim().toLowerCase().normalize("NFC")) {
    h = Math.imul(h ^ (ch.codePointAt(0) ?? 0), 16777619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** @param rings 2 to 5. Use 5 for a visitor drawing: smaller ones repeat often. The dots make a diamond that many steps wide from the centre. */
export function makeKolam(text: string, rings = 5, cell = 100): Kolam {
  const base = hash(text || "sanjay.dev.ai");
  let best: Kolam | null = null;
  // Try a few drawings for this text and keep the one with the fewest separate lines.
  for (let attempt = 0; attempt < 200; attempt++) {
    const k = draw(base + attempt * 7919, rings, cell);
    if (!best || k.paths.length < best.paths.length) best = k;
    if (best.paths.length === 1) break;
  }
  return best!;
}

function draw(seed: number, rings: number, cell: number): Kolam {
  const rand = rng(seed);
  const inside = (x: number, y: number) => Math.abs(x) + Math.abs(y) <= rings;
  const edges = new Map<string, boolean>();
  const key = (x: number, y: number, d: number) => {
    // an edge is shared by two cells: store it on the right/down side only
    if (d === 2) return `${x - 1},${y},0`;
    if (d === 3) return `${x},${y - 1},1`;
    return `${x},${y},${d}`;
  };
  // Decide each edge once, then copy it by quarter turns so the drawing has 4-way symmetry.
  for (let y = -rings; y <= rings; y++) {
    for (let x = -rings; x <= rings; x++) {
      if (!inside(x, y)) continue;
      for (const d of [0, 1]) {
        const [dx, dy] = DIRS[d];
        if (!inside(x + dx, y + dy) || edges.has(key(x, y, d))) continue;
        const open = rand() < 0.72;
        let [cx, cy, cd] = [x, y, d];
        for (let turn = 0; turn < 4; turn++) {
          edges.set(key(cx, cy, cd), open);
          [cx, cy, cd] = [-cy, cx, (cd + 1) % 4];
        }
      }
    }
  }
  const isOpen = (x: number, y: number, d: number) => edges.get(key(x, y, d)) ?? false;

  const wall = 0.34; // how far the line stays from a dot when the side is closed
  const at = (x: number, y: number, d: number) => {
    const reach = isOpen(x, y, d) ? 0.5 : wall;
    return [x + DIRS[d][0] * reach, y + DIRS[d][1] * reach];
  };

  // Each cell has 4 pieces: piece q joins side q to side q+1. Follow them until the line closes.
  const seen = new Set<string>();
  const paths: string[] = [];
  const n = (v: number) => +(v * cell).toFixed(1);

  for (let y = -rings; y <= rings; y++) {
    for (let x = -rings; x <= rings; x++) {
      if (!inside(x, y)) continue;
      for (let q = 0; q < 4; q++) {
        if (seen.has(`${x},${y},${q}`)) continue;
        let [cx, cy, piece] = [x, y, q];
        let forward = true; // forward = from side q to side q+1
        let d = "";
        while (!seen.has(`${cx},${cy},${piece}`)) {
          seen.add(`${cx},${cy},${piece}`);
          const from = forward ? piece : (piece + 1) % 4;
          const to = forward ? (piece + 1) % 4 : piece;
          const turn = forward ? 1 : -1;
          const [ax, ay] = at(cx, cy, from);
          const [bx, by] = at(cx, cy, to);
          // direction of travel at each end
          const tan = (side: number, arriving: boolean) => {
            const [ox, oy] = DIRS[side];
            const along = [-oy * turn, ox * turn];
            if (!isOpen(cx, cy, side)) return along;
            const s = arriving ? 1 : -1;
            return [(along[0] + ox * s) * Math.SQRT1_2, (along[1] + oy * s) * Math.SQRT1_2];
          };
          const ta = tan(from, false);
          const tb = tan(to, true);
          const reach = Math.hypot(bx - ax, by - ay) * 0.39;
          if (!d) d = `M${n(ax)} ${n(ay)}`;
          d += `C${n(ax + ta[0] * reach)} ${n(ay + ta[1] * reach)} ${n(bx - tb[0] * reach)} ${n(by - tb[1] * reach)} ${n(bx)} ${n(by)}`;
          if (isOpen(cx, cy, to)) {
            // cross into the next cell; the line goes around the next dot the other way
            cx += DIRS[to][0];
            cy += DIRS[to][1];
            const entry = (to + 2) % 4;
            forward = !forward;
            piece = forward ? entry : (entry + 3) % 4;
          } else {
            piece = forward ? to : (to + 3) % 4;
          }
        }
        paths.push(d + "Z");
      }
    }
  }
  const dots: Kolam["dots"] = [];
  for (let y = -rings; y <= rings; y++)
    for (let x = -rings; x <= rings; x++) if (inside(x, y)) dots.push({ x: x * cell, y: y * cell });
  return { paths, dots, size: (rings * 2 + 1.4) * cell, seed };
}
