/** The width of a name in the heading font, so the field and the picture can fit any name. */

const HAS_OTHER_SCRIPT = /[^\u0000-\u024F\p{P}\p{S}\p{Z}]/u;

/** Font names come from the page. Hind takes over for Hindi letters. */
export function nameFonts() {
  const css = getComputedStyle(document.documentElement);
  return `${css.getPropertyValue("--font-bricolage")}, ${css.getPropertyValue("--font-hind")}, sans-serif`;
}

let pen: CanvasRenderingContext2D | null = null;

/**
 * wide: width of the name in em.
 * stretch: long Latin names use the narrow letters of Bricolage (75 to 100). Hind has only one width.
 * tall: Hindi has signs above and below the letters, so it needs more room.
 */
export function fitName(name: string) {
  pen ??= document.createElement("canvas").getContext("2d");
  if (!pen) return { wide: name.length * 0.6, stretch: 100, tall: false };
  pen.font = `800 100px ${nameFonts()}`;
  const full = pen.measureText(name).width / 100;
  const tall = HAS_OTHER_SCRIPT.test(name);
  const stretch = tall ? 100 : Math.min(100, Math.max(75, 100 - (full - 10) * 4.2));
  return { wide: (full * stretch) / 100, stretch, tall };
}
