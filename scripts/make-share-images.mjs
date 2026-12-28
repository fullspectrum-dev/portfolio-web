// Makes the pictures people see when they share a link. Run it again after you change the words:
//   node scripts/make-share-images.mjs
// It needs Google Chrome and the internet (for the heading font).
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { hero } from "../content/home.ts";
import { projectsHeading } from "../content/projects.ts";
import { servicesHeading } from "../content/services.ts";
import { site } from "../content/site.ts";

const root = new URL("../", import.meta.url);
const images = [
  { folder: "app/", text: hero.headline },
  { folder: "app/services/", text: servicesHeading },
  { folder: "app/work/[slug]/", text: projectsHeading },
];

const emblem = await readFile(new URL("public/brand/emblem-on-dark.svg", root), "base64");
const escapeHtml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const html = (text) => `<!doctype html>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wdth,wght@75..100,200..800&display=block">
<style>
  body { margin: 0; width: 1200px; height: 630px; position: relative; overflow: hidden; background: #101329; color: #f4f2ec; font-family: "Bricolage Grotesque"; }
  img { position: absolute; right: 8px; top: 15px; width: 600px; height: 600px; }
  div { position: absolute; left: 56px; top: 56px; bottom: 56px; width: 545px; display: flex; flex-direction: column; justify-content: space-between; will-change: transform; }
  p { margin: 0; font-size: 34px; font-weight: 700; letter-spacing: -0.03em; line-height: 1; }
  h1 { margin: 0; font-weight: 780; font-stretch: 82%; letter-spacing: -0.045em; line-height: 0.92; text-wrap: balance; }
</style>
<img alt="" src="data:image/svg+xml;base64,${emblem}">
<div><p>${escapeHtml(site.name)}</p><h1>${escapeHtml(text)}</h1></div>`;

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });

for (const { folder, text } of images) {
  await page.setContent(html(text), { waitUntil: "networkidle" });
  const fontReady = await page.evaluate(async () => {
    await document.fonts.ready;
    // The largest size that fits beside the emblem.
    const heading = document.querySelector("h1");
    let size = 136;
    do heading.style.fontSize = `${--size}px`;
    while (heading.offsetHeight > 420 || heading.scrollWidth > heading.clientWidth);
    return document.fonts.check('780 80px "Bricolage Grotesque"');
  });
  if (!fontReady) throw new Error("The heading font did not load. Check the internet and try again.");

  const file = new URL(`${folder}opengraph-image.png`, root);
  await mkdir(dirname(fileURLToPath(file)), { recursive: true });
  await page.screenshot({ path: fileURLToPath(file) });
  await writeFile(new URL(`${folder}opengraph-image.alt.txt`, root), `${site.name}: ${text}`);
  console.log(`${folder}opengraph-image.png`);
}
await browser.close();
