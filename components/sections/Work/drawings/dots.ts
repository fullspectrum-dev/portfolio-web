export type Palette = { ground: string; strong: string; quiet: string; accent: string };

/** Fills the whole picture. Sizes are CSS pixels; the canvas is already scaled. */
export type Drawing = (ctx: CanvasRenderingContext2D, width: number, height: number, palette: Palette) => void;

export type Dot = [x: number, y: number, radius: number];

export function plot(ctx: CanvasRenderingContext2D, color: string, dots: Dot[]) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [x, y, radius] of dots) {
    if (radius < 0.2) continue;
    ctx.moveTo(x + radius, y);
    ctx.arc(x, y, radius, 0, Math.PI * 2);
  }
  ctx.fill();
}

/** Centres of a square grid that covers the picture and sits in its middle. */
export function lattice(width: number, height: number, pitch: number): [x: number, y: number][] {
  const columns = Math.ceil(width / pitch);
  const rows = Math.ceil(height / pitch);
  const left = (width - (columns - 1) * pitch) / 2;
  const top = (height - (rows - 1) * pitch) / 2;
  return Array.from({ length: columns * rows }, (_, i) => [
    left + (i % columns) * pitch,
    top + Math.floor(i / columns) * pitch,
  ]);
}
