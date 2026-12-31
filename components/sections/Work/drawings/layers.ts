import { plot, type Dot, type Drawing } from "./dots";

const SIDE = 23;
const LAYERS = [0, 1, 2, 3];
/** Where the orange line goes through every layer (each layer runs from -1 to 1). */
const PIERCE = 0.73;

/** Size of a dot inside each layer, top to bottom, from 0 to 1. */
const TEXTURES: ((u: number, v: number) => number)[] = [
  (u, v) => 0.5 + 0.5 * Math.cos(Math.hypot(u - PIERCE, v - PIERCE) * 7.5),
  (u) => 0.5 + 0.5 * Math.cos(u * 10),
  (u, v) => 0.5 + 0.5 * Math.cos((u + v) * 7),
  () => 0.35,
];

/** Business APIs: flat layers of dots in a stack, with one straight way through all of them. */
export const layers: Drawing = (ctx, width, height, palette) => {
  const halfWidth = Math.min(width * 0.38, height * 0.47);
  const halfHeight = halfWidth * 0.42;
  const gap = Math.min((height * 0.73 - halfHeight * 2) / (LAYERS.length - 1), halfHeight);
  const firstY = height * 0.55 - ((LAYERS.length - 1) * gap) / 2;
  const pitch = halfWidth / (SIDE - 1);

  const place = (u: number, v: number, layer: number): [number, number] => [
    width / 2 + ((u - v) * halfWidth) / 2,
    firstY + layer * gap + ((u + v) * halfHeight) / 2,
  ];

  /** A layer covers what lies behind it, with a small clear edge. */
  const isCovered = ([x, y]: Dot, layer: number) =>
    LAYERS.slice(0, layer).some((above) => {
      const across = (x - width / 2) / halfWidth;
      const down = (y - firstY - above * gap) / halfHeight;
      return Math.abs(across) + Math.abs(down) < 1 + 2 / SIDE;
    });

  /** Small dots from this layer up. */
  const rise = (u: number, v: number, layer: number, radius: number, length = gap): Dot[] => {
    const [x, y] = place(u, v, layer);
    const step = pitch * 0.62;
    return Array.from({ length: Math.floor(length / step) }, (_, i): Dot => [x, y - (i + 1) * step, radius]).filter(
      (dot) => !isCovered(dot, layer),
    );
  };

  for (const layer of LAYERS) {
    const [pierceX, pierceY] = place(PIERCE, PIERCE, layer);
    const lineLength = layer ? gap : gap * 1.6;

    const sheet: Dot[] = [];
    for (let i = 0; i < SIDE * SIDE; i++) {
      const column = i % SIDE;
      const row = Math.floor(i / SIDE);
      const fromEdge = Math.min(column, row, SIDE - 1 - column, SIDE - 1 - row);
      const u = (column / (SIDE - 1)) * 2 - 1;
      const v = (row / (SIDE - 1)) * 2 - 1;
      const [x, y] = place(u, v, layer);
      const onLine = Math.abs(x - pierceX) < pitch * 0.5 && y < pierceY + pitch && y > pierceY - lineLength - pitch * 0.5;
      const dot: Dot = [x, y, pitch * (fromEdge === 0 ? 0.42 : fromEdge === 1 ? 0.08 : 0.1 + 0.3 * TEXTURES[layer](u, v))];
      if (!onLine && !isCovered(dot, layer)) sheet.push(dot);
    }

    plot(ctx, palette.strong, sheet);
    if (layer > 0) plot(ctx, palette.quiet, [...rise(-1, 1, layer, pitch * 0.12), ...rise(1, -1, layer, pitch * 0.12)]);
    plot(ctx, palette.accent, [[pierceX, pierceY, pitch * 0.62], ...rise(PIERCE, PIERCE, layer, pitch * 0.17, lineLength)]);
  }
};
