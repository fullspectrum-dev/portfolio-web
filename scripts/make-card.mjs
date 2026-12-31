// Makes the hero card pictures from assets/portrait-card.png. The picture itself is not changed,
// only the empty space around the card is cut off.
//
//   node scripts/make-card.mjs
//
// Writes public/images/portrait-card-<width>.avif and .webp.

import { fileURLToPath } from "node:url";
import sharp from "sharp";

const WIDTHS = [480, 768, 1193]; // Also in lib/portrait.ts.
const file = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));

// From the left edge of the lower badge to the right edge of the upper one.
const card = await sharp(file("assets/portrait-card.png")).extract({ left: 60, top: 96, width: 1193, height: 1401 }).png().toBuffer();
for (const width of WIDTHS) {
  const picture = sharp(card).resize({ width });
  await picture.clone().avif({ quality: 65, effort: 6 }).toFile(file(`public/images/portrait-card-${width}.avif`));
  await picture.clone().webp({ quality: 86, effort: 6 }).toFile(file(`public/images/portrait-card-${width}.webp`));
}
