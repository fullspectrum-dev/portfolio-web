const SVG = "http://www.w3.org/2000/svg";
let count = 0;

/**
 * The liquid look: blur, then strong alpha contrast, so near shapes melt together.
 * Full mode only. `melt` goes from 0 (no contrast) to 1 (gain 18, shift -8).
 */
export function createLiquid(target: HTMLElement, maxBlur: number) {
  const id = `liquid-${++count}`;
  const svg = document.createElementNS(SVG, "svg");
  const filter = document.createElementNS(SVG, "filter");
  const blurNode = document.createElementNS(SVG, "feGaussianBlur");
  const contrast = document.createElementNS(SVG, "feColorMatrix");

  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.position = "absolute";
  filter.id = id;
  filter.setAttribute("color-interpolation-filters", "sRGB");
  contrast.setAttribute("type", "matrix");

  // Room for the blur on each side, in percent of the element.
  const { width, height } = target.getBoundingClientRect();
  const sideX = Math.ceil((maxBlur * 250) / Math.max(width, 1));
  const sideY = Math.ceil((maxBlur * 250) / Math.max(height, 1));
  filter.setAttribute("x", `-${sideX}%`);
  filter.setAttribute("y", `-${sideY}%`);
  filter.setAttribute("width", `${100 + 2 * sideX}%`);
  filter.setAttribute("height", `${100 + 2 * sideY}%`);

  filter.append(blurNode, contrast);
  svg.append(filter);
  document.body.append(svg);

  return {
    set(blur: number, melt: number) {
      if (blur <= 0 && melt <= 0) {
        target.style.filter = "";
        return;
      }
      blurNode.setAttribute("stdDeviation", blur.toFixed(2));
      contrast.setAttribute("values", `1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${1 + 17 * melt} ${-8 * melt}`);
      target.style.filter = `url(#${id})`;
    },
    remove() {
      target.style.filter = "";
      svg.remove();
    },
  };
}
