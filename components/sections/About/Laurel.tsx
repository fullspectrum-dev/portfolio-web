// A quarter-open branch: leaves in pairs on an arc, drawn as thin outlines.
const CENTRE = { x: 27, y: 23 };
const RADIUS = 20;
const LEAF = "M0 0Q4 -3.2 8.5 0Q4 3.2 0 0Z";

const place = (angle: number, turn: number) => {
  const radians = (angle * Math.PI) / 180;
  const x = (CENTRE.x + RADIUS * Math.cos(radians)).toFixed(2);
  const y = (CENTRE.y + RADIUS * Math.sin(radians)).toFixed(2);
  return `translate(${x} ${y}) rotate(${angle + 90 + turn})`;
};

const leaves = [
  ...[112, 137, 162, 187, 212].flatMap((angle) => [place(angle, -42), place(angle, 42)]),
  place(236, 0),
];

export function Laurel({ side }: { side: "left" | "right" }) {
  return (
    <svg
      viewBox="-1 -5 30 50"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      className={`h-auto w-6 flex-none md:w-9 ${side === "right" ? "-scale-x-100" : ""}`}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M27 43A20 20 0 0 1 15.8 6.4" />
      {leaves.map((transform) => (
        <path key={transform} d={LEAF} transform={transform} />
      ))}
    </svg>
  );
}
