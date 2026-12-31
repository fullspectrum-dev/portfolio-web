// Makes the share picture public/images/og.jpg (1200 x 630) from assets/portrait.png (see make-portrait.mjs).
//
//   node scripts/make-images.mjs
//
// Needs Chrome or Edge, and internet for the web fonts.

import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { hero } from "../content/site.ts";
import { launchBrowser } from "./browser.mjs";

const images = new URL("../public/images/", import.meta.url);
const file = (name) => fileURLToPath(new URL(name, images));
const original = fileURLToPath(new URL("../assets/portrait.png", import.meta.url));

const accent = (line) => line.replace(/\*([^*]+)\*/g, "<em>$1</em>");
const photo = (await sharp(original).webp({ quality: 90 }).toBuffer()).toString("base64");

// Same layout, masks and blend as the hero (PROMPT.md, 7.2).
const html = `<!doctype html>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@500&family=Instrument+Serif:ital@1&display=block">
<style>
  body { margin: 0; width: 1200px; height: 630px; position: relative; overflow: hidden; background: #0d0d0b; color: #efede7; }
  img {
    position: absolute; right: -70px; bottom: 0; width: 630px; height: 630px;
    filter: grayscale(1) contrast(1.08); mix-blend-mode: lighten;
    mask-image: linear-gradient(to right, transparent, #000 30%, #000 82%, transparent), linear-gradient(transparent, #000 12%, #000 58%, transparent 96%);
    mask-composite: intersect;
  }
  p { position: absolute; top: 178px; left: 48px; margin: 0; font: 500 118px/1.08 Geist; letter-spacing: -0.06em; white-space: nowrap; }
  span { display: block; }
  span:first-child { margin-left: 72px; }
  em { font: italic 400 1em/1 "Instrument Serif"; letter-spacing: -0.01em; color: #ff4f1f; }
</style>
<img src="data:image/webp;base64,${photo}" alt="">
<p>${hero.lines.map((line) => `<span>${accent(line)}</span>`).join("")}</p>`;

const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html, { waitUntil: "networkidle" });
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((font) => font.status === "loaded").map((font) => font.family.replaceAll('"', ""));
  });
  if (!loaded.includes("Geist") || !loaded.includes("Instrument Serif")) {
    throw new Error("The web fonts did not load, so og.jpg was not made. Check the internet connection.");
  }
  const { size } = await sharp(await page.screenshot()).jpeg({ quality: 88, mozjpeg: true }).toFile(file("og.jpg"));
  console.log(`og.jpg  ${Math.round(size / 1024)} KB`);
} finally {
  await browser.close();
}
