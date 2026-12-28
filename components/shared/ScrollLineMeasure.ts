export type Box = { left: number; top: number; right: number; bottom: number };

/** One `[data-section]`, with everything inside it that the line must stay away from. */
export type Area = {
  top: number;
  bottom: number;
  /** A full colour background hides the line. */
  solid: boolean;
  boxes: Box[];
  exit: Exit | null;
};

/** Where a drawing inside a section runs out of it, and the direction it is going. */
export type Exit = { side: "left" | "right" | "bottom"; x: number; y: number; dx: number; dy: number };

export type Layout = {
  width: number;
  height: number;
  gutter: number;
  areas: Area[];
  /** The lowest point of the hero kolam, and the bottom of its picture. */
  start: { x: number; y: number; bottom: number } | null;
};

const CONTROLS = "a, button, input, textarea, select, svg, img, canvas, video";

/** The part of an element's box that is not cut off by a closed panel around it. */
function clipBox(el: Element, section: Element, known: Map<Element, Box | null>): Box | null {
  const saved = known.get(el);
  if (saved !== undefined) return saved;
  const outer = el === section || !el.parentElement ? null : clipBox(el.parentElement, section, known);
  let clip = outer;
  const { overflowX, overflowY } = getComputedStyle(el);
  if (overflowX !== "visible" || overflowY !== "visible") {
    const r = el.getBoundingClientRect();
    clip = outer ? cut(r, outer) : { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
  }
  known.set(el, clip);
  return clip;
}

const cut = (a: Box, b: Box): Box => ({
  left: Math.max(a.left, b.left),
  top: Math.max(a.top, b.top),
  right: Math.min(a.right, b.right),
  bottom: Math.min(a.bottom, b.bottom),
});

function boxesIn(section: Element, origin: DOMRect): Box[] {
  const boxes: Box[] = [];
  const known = new Map<Element, Box | null>();
  const add = (rects: Iterable<DOMRect>, owner: Element) => {
    const clip = clipBox(owner, section, known);
    for (const rect of rects) {
      const box = clip ? cut(rect, clip) : rect;
      // Tiny boxes are text for screen readers only.
      if (box.right - box.left < 4 || box.bottom - box.top < 4) continue;
      boxes.push({
        left: box.left - origin.left,
        top: box.top - origin.top,
        right: box.right - origin.left,
        bottom: box.bottom - origin.top,
      });
    }
  };

  const range = document.createRange();
  const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode;
    const parent = text.parentElement;
    if (!text.nodeValue?.trim() || !parent || parent.closest("svg") || !parent.checkVisibility()) continue;
    range.selectNodeContents(text);
    add(range.getClientRects(), parent);
  }
  for (const el of section.querySelectorAll(CONTROLS)) {
    if (!el.parentElement?.closest("svg") && el.checkVisibility()) add([el.getBoundingClientRect()], el);
  }
  return boxes;
}

/** The steps section has its own line that runs off the page. The scroll line takes over from there. */
function exitOf(section: Element, origin: DOMRect): Exit | null {
  const area = section.getBoundingClientRect();
  for (const path of section.querySelectorAll<SVGPathElement>("svg path")) {
    const matrix = path.checkVisibility() ? path.getScreenCTM() : null;
    if (!matrix) continue;
    const length = path.getTotalLength();
    const at = (part: number) => path.getPointAtLength(length * part).matrixTransform(matrix);
    const sideOf = (p: DOMPoint) =>
      p.y > area.bottom ? "bottom" : p.x > area.right ? "right" : p.x < area.left ? "left" : null;
    if (!sideOf(at(1))) continue;
    let part = 1;
    while (part > 0.5 && sideOf(at(part - 0.002))) part -= 0.002;
    const outside = at(part);
    const inside = at(part - 0.01);
    const size = Math.hypot(outside.x - inside.x, outside.y - inside.y) || 1;
    return {
      side: sideOf(outside) ?? "bottom",
      x: outside.x - origin.left,
      y: outside.y - origin.top,
      dx: (outside.x - inside.x) / size,
      dy: (outside.y - inside.y) / size,
    };
  }
  return null;
}

const isSolid = (el: Element) => !/transparent|, 0\)|\/ 0\)/.test(getComputedStyle(el).backgroundColor);

/** Reads the page once. All numbers are pixels from the top left corner of <main>. */
export function measure(main: HTMLElement): Layout {
  const origin = main.getBoundingClientRect();
  const sections = [...main.querySelectorAll("[data-section]")];
  const wrap = main.querySelector(".wrap");

  const areas = sections.map((section) => {
    const rect = section.getBoundingClientRect();
    const solid = isSolid(section);
    return {
      top: rect.top - origin.top,
      bottom: rect.bottom - origin.top,
      solid,
      boxes: boxesIn(section, origin),
      exit: solid ? exitOf(section, origin) : null,
    };
  });

  const holder = main.querySelector("[data-line-start]");
  const from = (holder?.querySelector("svg") ?? holder)?.getBoundingClientRect();
  // The kolam's own line ends a little above the bottom of its picture (see `size` in lib/kolam.ts).
  const start = from && from.height > 0
    ? {
        x: from.left + from.width / 2 - origin.left,
        y: from.bottom - from.height * 0.0316 - origin.top,
        bottom: from.bottom - origin.top,
      }
    : null;

  return {
    width: origin.width,
    height: origin.height,
    gutter: wrap ? parseFloat(getComputedStyle(wrap).paddingLeft) : 0,
    areas,
    start,
  };
}
