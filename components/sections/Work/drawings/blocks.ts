import { plot, type Dot, type Drawing } from "./dots";

type Texture = (column: number, row: number, columns: number, rows: number) => number;
type Block = { x: number; y: number; columns: number; rows: number; texture: Texture; accent?: boolean };

const solid: Texture = () => 0.42;
const frame: Texture = (c, r, columns, rows) => {
  const edge = Math.min(c, r, columns - 1 - c, rows - 1 - r);
  return edge === 0 ? 0.42 : edge === 1 ? 0 : 0.16;
};
const rows: Texture = (_, r) => (r % 2 ? 0.14 : 0.4);
const checks: Texture = (c, r) => ((c + r) % 2 ? 0.12 : 0.42);
const slope: Texture = (c, r, columns, rows) => 0.1 + 0.36 * ((c + rows - 1 - r) / (columns + rows - 2));
const lens: Texture = (c, r, columns, rows) =>
  0.46 - 0.34 * Math.min(1, Math.hypot((c + 0.5) / columns - 0.5, (r + 0.5) / rows - 0.5) * 1.7);

// Places are grid steps. The first block is where the lines start.
const TALL = {
  size: [36, 44],
  blocks: [
    { x: 4, y: 7, columns: 13, rows: 11, texture: slope },
    { x: 24, y: 11, columns: 8, rows: 7, texture: checks },
    { x: 15, y: 22, columns: 5, rows: 5, texture: solid, accent: true },
    { x: 4, y: 30, columns: 7, rows: 9, texture: rows },
    { x: 20, y: 31, columns: 12, rows: 9, texture: lens },
    { x: 27, y: 22, columns: 5, rows: 5, texture: frame },
  ] as Block[],
  lines: [
    [[17, 14], [23, 14]],
    [[10, 18], [10, 24], [14, 24]],
    [[20, 24], [26, 24]],
    [[17, 27], [17, 34], [11, 34]],
    [[17, 34], [19, 34]],
    [[29, 18], [29, 21]],
    [[29, 27], [29, 30]],
  ],
};

const WIDE = {
  size: [48, 34],
  blocks: [
    { x: 4, y: 6, columns: 13, rows: 10, texture: slope },
    { x: 31, y: 7, columns: 9, rows: 6, texture: checks },
    { x: 21, y: 15, columns: 5, rows: 5, texture: solid, accent: true },
    { x: 6, y: 22, columns: 9, rows: 7, texture: rows },
    { x: 31, y: 18, columns: 13, rows: 10, texture: lens },
    { x: 21, y: 25, columns: 5, rows: 4, texture: frame },
  ] as Block[],
  lines: [
    [[17, 10], [30, 10]],
    [[23, 10], [23, 14]],
    [[10, 16], [10, 21]],
    [[15, 25], [20, 25]],
    [[23, 20], [23, 24]],
    [[26, 17], [28, 17], [28, 22], [30, 22]],
    [[36, 13], [36, 17]],
  ],
};

/** Commerce platform: blocks of different kinds on one grid, joined by lines. */
export const blocks: Drawing = (ctx, width, height, palette) => {
  const plan = height > width ? TALL : WIDE;
  const [columns, rowCount] = plan.size;
  const pitch = Math.max(width / columns, height / rowCount);
  const left = (width - (columns - 1) * pitch) / 2;
  const top = (height - (rowCount - 1) * pitch) / 2;
  const dot = (column: number, row: number, radius: number): Dot => [left + column * pitch, top + row * pitch, radius * pitch];

  const inBlock = (column: number, row: number, margin: number) =>
    plan.blocks.some(
      (block) =>
        column >= block.x - margin &&
        row >= block.y - margin &&
        column < block.x + block.columns + margin &&
        row < block.y + block.rows + margin,
    );

  const onLine = new Set<string>();
  const wires: Dot[] = [];
  for (const line of plan.lines) {
    line.slice(1).forEach(([toColumn, toRow], i) => {
      const [fromColumn, fromRow] = line[i];
      const steps = Math.max(Math.abs(toColumn - fromColumn), Math.abs(toRow - fromRow));
      for (let step = 0; step <= steps; step++) {
        const column = fromColumn + (Math.sign(toColumn - fromColumn) * step);
        const row = fromRow + (Math.sign(toRow - fromRow) * step);
        const key = `${column},${row}`;
        if (onLine.has(key) || inBlock(column, row, 0)) continue;
        onLine.add(key);
        wires.push(dot(column, row, 0.2));
      }
    });
  }

  const air: Dot[] = [];
  for (let row = 0; row < rowCount; row++) {
    for (let column = 0; column < columns; column++) {
      if (!onLine.has(`${column},${row}`) && !inBlock(column, row, 1)) air.push(dot(column, row, 0.07));
    }
  }

  plot(ctx, palette.quiet, air);
  plot(ctx, palette.strong, wires);
  for (const block of plan.blocks) {
    const cells = Array.from({ length: block.columns * block.rows }, (_, i) => {
      const column = i % block.columns;
      const row = Math.floor(i / block.columns);
      return dot(block.x + column, block.y + row, block.texture(column, row, block.columns, block.rows));
    });
    plot(ctx, block.accent ? palette.accent : palette.strong, cells);
  }
};
