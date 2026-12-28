export const MAX_LETTERS = 40;

/** Signs that join a letter to the next one in Hindi, Bengali, Punjabi, Gujarati, Odia, Telugu, Kannada and Malayalam. */
const JOINS_NEXT = /[\u094D\u09CD\u0A4D\u0ACD\u0B4D\u0C4D\u0CCD\u0D4D]\u200D?$/;

/** Letters as a reader sees them, so "क्षि" is one letter and never cut in half. */
function lettersOf(text: string): string[] {
  const parts =
    "Segmenter" in Intl
      ? Array.from(new Intl.Segmenter("hi", { granularity: "grapheme" }).segment(text), (s) => s.segment)
      : (text.match(/\P{M}[\p{M}\u200C\u200D]*|\p{M}+/gu) ?? []);
  const letters: string[] = [];
  for (const part of parts) {
    const last = letters.length - 1;
    if (last >= 0 && JOINS_NEXT.test(letters[last]) && /^\p{L}/u.test(part)) letters[last] += part;
    else letters.push(part);
  }
  return letters;
}

export const countLetters = (text: string) => lettersOf(text).length;

export const limitName = (text: string) =>
  lettersOf(text.replace(/\s/g, " ")).slice(0, MAX_LETTERS).join("");

export const cleanName = (text: string) => limitName(text.replace(/\s+/g, " ").trim()).trim();
