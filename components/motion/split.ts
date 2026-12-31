import { SplitText } from "@/lib/motion/gsap";

export type Split = { pieces: HTMLElement[]; restore: () => void };

type Place = { left: number; top: number; height: number; block: Element };

/** The box that holds the lines around a text node. */
function blockOf(node: Node): Element {
  let element = node.parentElement!;
  while (getComputedStyle(element).display.startsWith("inline") && element.parentElement) element = element.parentElement;
  return element;
}

/** Puts a line break before a word. A short accent phrase is a box of its own, so the break goes before the box. */
function breakBefore(word: Element, root: Element) {
  let element = word;
  while (element.parentElement !== root && !element.previousSibling) element = element.parentElement!;
  element.before(document.createElement("br"));
}

/** Where each letter, or the first letter of each word, stands before the split. */
function measure(root: Element, chars: boolean): Place[] {
  const places: Place[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const block = blockOf(node);
    for (const found of node.nodeValue!.matchAll(chars ? /\S/gu : /\S+/gu)) {
      range.setStart(node, found.index);
      range.setEnd(node, found.index + 1);
      const { left, top, height } = range.getBoundingClientRect();
      places.push({ left, top, height, block });
    }
  }
  return places;
}

const startsLine = (places: Place[], i: number) =>
  i > 0 &&
  places[i].block === places[i - 1].block &&
  places[i].top - places[i - 1].top > places[i].height / 2;

/**
 * Splits text into letters or words that can move, on exactly the same places as before.
 * A copy is split. The real nodes come back in restore(), so React and the focus keep them.
 * Screen readers get the full sentence. null when the text cannot be split safely.
 */
export function splitText(element: HTMLElement, type: "chars" | "words"): Split | null {
  const originals = [...element.childNodes];
  const sentence = element.textContent!.replace(/\s+/g, " ").trim();
  const chars = type === "chars";

  const copy = document.createElement("span");
  copy.setAttribute("aria-hidden", "true");
  copy.append(...originals.map((node) => node.cloneNode(true)));
  copy.normalize();
  const spoken = document.createElement("span");
  spoken.className = "sr-only";
  spoken.textContent = sentence;
  element.replaceChildren(copy, spoken);

  const before = measure(copy, chars);
  const { height } = element.getBoundingClientRect();
  const split = SplitText.create(copy, { type: chars ? "words,chars" : "words", aria: "none" });
  const pieces = [...(chars ? split.chars : split.words)] as HTMLElement[];
  const restore = () => {
    split.kill();
    element.style.height = "";
    element.replaceChildren(...originals);
  };
  if (!pieces.length || pieces.length !== before.length) {
    restore();
    return null;
  }

  // Keep the line breaks.
  copy.style.whiteSpace = "nowrap";
  pieces.forEach((piece, i) => {
    if (startsLine(before, i)) breakBefore(chars ? piece.parentElement! : piece, copy);
  });

  // Loose letters lose their kerning, and the lines round to other pixels. Put each piece back.
  const after = measure(copy, chars);
  const shifts = after.map((place, i) => before[i].left - place.left);
  pieces.forEach((piece, i) => {
    const first = i === 0 || startsLine(before, i) || before[i].block !== before[i - 1].block;
    const margin = first ? 0 : shifts[i] - shifts[i - 1];
    if (Math.abs(margin) > 0.02) piece.style.marginLeft = `${margin}px`;
    const drop = before[i].top - after[i].top;
    if (Math.abs(drop) > 0.02) piece.style.top = `${drop}px`;
  });
  // So the page below does not move.
  if (getComputedStyle(element).display !== "inline") element.style.height = `${height}px`;

  return { pieces, restore };
}
