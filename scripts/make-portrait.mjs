// Puts Sanjay's desk photo on the dark page background, ready for the hero.
//
//   node scripts/make-portrait.mjs     then: node scripts/make-images.mjs
//
// Reads assets/sanjay-desk.png (the photo) and assets/sanjay-desk-mask.png (white = Sanjay).
// Writes assets/portrait.png. Only the room behind him changes. His face is not touched.

import { fileURLToPath } from "node:url";
import sharp from "sharp";

const file = (name) => fileURLToPath(new URL(`../assets/${name}`, import.meta.url));
const SIZE = 1254; // The hero box is square.
const SCALE = 1.08;
const LEFT = 60;
const TOP = -24;

const photo = file("sanjay-desk.png");
const { width, height } = await sharp(photo).metadata();
const svg = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`);

/** The photo with a mask as its transparency. */
const cut = async (picture, mask) =>
  sharp(await picture.removeAlpha().png().toBuffer())
    .joinChannel(await mask.extractChannel(0).raw().toBuffer(), { raw: { width, height, channels: 1 } })
    .png()
    .toBuffer();

// The laptop is out of focus, so its edge is soft too. It goes a little under his arm.
const lid = svg(width, height, `<rect width="100%" height="100%" fill="#000"/>
  <path d="M905 662 L${width + 30} 676 V${height} H660 L868 696 Q878 664 905 662 Z" fill="#fff"/>`);
const laptop = await cut(sharp(photo).linear(0.5, 0), sharp(lid).blur(4));
// The photo ends at his sleeve, so the sleeve fades out on that side.
const sleeve = svg(width, height, `<defs><linearGradient id="fade"><stop offset="0.02"/><stop offset="0.3" stop-color="#fff"/></linearGradient></defs>
  <rect width="100%" height="100%" fill="url(#fade)"/>
  <path d="M230 0H${width}V${height}H330V660L230 600Z" fill="#fff"/>`);
// The curve takes the last light of the room off the edge of his hair and shirt.
const outline = await sharp(file("sanjay-desk-mask.png")).linear(1.35, -89).toColourspace("srgb").png().toBuffer();
const mask = await sharp(outline).composite([{ input: await sharp(sleeve).blur(12).png().toBuffer(), blend: "multiply" }]).png().toBuffer();
// A little more light on the whole of him, as if the lamp was closer.
const person = await cut(sharp(photo).linear(1.1, 0), sharp(mask));

/** On the big square, at the final size. */
async function placed(layer) {
  const w = Math.round(width * SCALE);
  const h = Math.round(height * SCALE);
  const input = await sharp(layer)
    .resize(w, h)
    .extract({ left: 0, top: -TOP, width: Math.min(w, SIZE - LEFT), height: SIZE })
    .toBuffer();
  return { input, left: LEFT, top: 0 };
}

// A soft light on the wall behind him, so the dark hair stands out.
const wall = svg(SIZE, SIZE, `<defs><radialGradient id="light" cx="0.52" cy="0.4" r="0.52">
    <stop offset="0" stop-color="#3b3a37"/><stop offset="0.45" stop-color="#262522"/><stop offset="1" stop-color="#0a0a09"/>
  </radialGradient></defs><rect width="100%" height="100%" fill="url(#light)"/>`);

await sharp(wall)
  .composite([await placed(laptop), await placed(person)])
  .png({ compressionLevel: 9 })
  .toFile(file("portrait.png"));
console.log("assets/portrait.png");
