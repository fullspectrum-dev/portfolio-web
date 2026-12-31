import { site } from "@/content/site";

// Made by scripts/make-card.mjs. Keep the widths the same in both files.
const CARD_WIDTHS = [480, 768, 1193];

const cardSet = (type: "avif" | "webp") =>
  CARD_WIDTHS.map((width) => `/images/portrait-card-${width}.${type} ${width}w`).join(", ");

/** The hero picture: Sanjay's own card, with its badges in the picture. */
export const portraitCard = {
  avif: cardSet("avif"),
  webp: cardSet("webp"),
  src: "/images/portrait-card-768.webp",
  width: 1193,
  height: 1401,
  alt: `${site.portrait.alt} at his laptop. On the picture: AI Engineer, Full Stack Developer, 2+ years experience, 225+ DSA solved, 10 products built.`,
};
