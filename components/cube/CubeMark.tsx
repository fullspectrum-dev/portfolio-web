import type { Ref } from "react";
import { BOX, markShape, radiusOf, type MarkView } from "./geometry";

const still = markShape({ size: radiusOf(BOX) });

/** The S cube as SVG, drawn complete. `drawMark` changes it frame by frame. */
export function CubeMark({ className, ref }: { className: string; ref: Ref<SVGSVGElement> }) {
  return (
    <svg
      ref={ref}
      className={className}
      viewBox={`${-BOX / 2} ${-BOX / 2} ${BOX} ${BOX}`}
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d={still.thin} stroke="currentColor" strokeWidth={still.thinWidth} strokeOpacity={still.thinOpacity} />
      <path d={still.s} stroke="currentColor" strokeWidth={still.sWidth} />
      {still.squares.map((square) => (
        <rect key={square.x} {...square} height={square.width} className="fill-orange" />
      ))}
    </svg>
  );
}

function set(element: Element, values: Record<string, string>) {
  for (const [name, value] of Object.entries(values)) element.setAttribute(name, value);
}

export function drawMark(svg: SVGSVGElement, view: MarkView) {
  const shape = markShape(view);
  const [thin, s, ...squares] = svg.children;
  set(thin, { d: shape.thin, "stroke-width": shape.thinWidth, "stroke-opacity": shape.thinOpacity });
  set(s, { d: shape.s, "stroke-width": shape.sWidth });
  squares.forEach((square, i) => set(square, { ...shape.squares[i], height: shape.squares[i].width }));
}
