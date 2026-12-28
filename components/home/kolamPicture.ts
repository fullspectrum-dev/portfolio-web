import { makeKolam } from "@/lib/kolam";
import { cleanName } from "./businessName";
import { fitName, nameFonts } from "./nameFont";

const SIDE = 1080;
const MARGIN = 72;
const KOLAM = { x: SIDE / 2, y: 446, width: 800 };
const NAME = { baseline: 992, max: 150, width: SIDE - MARGIN * 2 };
const LOGO = { x: MARGIN - 8, y: 60, width: 218, ratio: 232 / 1011.3 };

/** Colours come from the page, so the picture always matches the site. */
function readTheme() {
  const css = getComputedStyle(document.documentElement);
  const read = (name: string) => css.getPropertyValue(name).trim();
  return {
    night: read("--night"),
    rice: read("--rice"),
    marigold: read("--marigold"),
    kumkum: read("--kumkum"),
  };
}

/** Some browsers will not put an SVG on a canvas unless it has a width and height. */
async function loadLogo() {
  const response = await fetch("/brand/logo-on-dark.svg");
  if (!response.ok) throw new Error("The logo did not load.");
  const svg = (await response.text()).replace("<svg ", '<svg width="1011.3" height="232" ');
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  await image.decode();
  return image;
}

function drawKolam(ctx: CanvasRenderingContext2D, name: string, line: string, dot: string) {
  const { paths, dots, size } = makeKolam(name, 5);
  ctx.save();
  ctx.translate(KOLAM.x, KOLAM.y);
  ctx.scale(KOLAM.width / size, KOLAM.width / size);
  ctx.fillStyle = dot;
  for (const { x, y } of dots) {
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = line;
  ctx.lineWidth = 12;
  ctx.lineJoin = "round";
  for (const path of paths) ctx.stroke(new Path2D(path));
  ctx.restore();
}

function drawName(ctx: CanvasRenderingContext2D, name: string) {
  const width = fitName(name).stretch < 88 ? "condensed" : "normal";
  const font = (size: number) => `normal normal 800 ${width} ${size}px ${nameFonts()}`;
  ctx.font = font(100);
  const box = ctx.measureText(name);
  const wide = box.actualBoundingBoxLeft + box.actualBoundingBoxRight;
  const size = Math.min(NAME.max, (NAME.width / wide) * 100);
  ctx.font = font(size);
  ctx.fillText(name, MARGIN + (box.actualBoundingBoxLeft * size) / 100, NAME.baseline);
}

export async function makeKolamPicture(businessName: string): Promise<Blob> {
  const name = cleanName(businessName);
  const theme = readTheme();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIDE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser cannot make the picture.");

  // Hindi letters are in their own font file. Ask for it by name, then wait.
  const [logo] = await Promise.all([loadLogo(), document.fonts.load(`800 100px ${nameFonts()}`, name)]);
  await document.fonts.ready;

  ctx.fillStyle = theme.night;
  ctx.fillRect(0, 0, SIDE, SIDE);
  drawKolam(ctx, name, theme.marigold, theme.kumkum);
  ctx.fillStyle = theme.rice;
  drawName(ctx, name);
  ctx.drawImage(logo, LOGO.x, LOGO.y, LOGO.width, LOGO.width * LOGO.ratio);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No picture."))), "image/png"),
  );
}

export async function saveKolamPicture(businessName: string) {
  const url = URL.createObjectURL(await makeKolamPicture(businessName));
  const link = document.createElement("a");
  const slug = businessName.replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  link.href = url;
  link.download = `kolam-${slug || "drawing"}.png`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
