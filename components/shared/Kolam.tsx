import { makeKolam } from "@/lib/kolam";

type Props = {
  text: string;
  rings?: number;
  /** "load" draws the line once with CSS when it mounts. Change `key` to draw it again. */
  draw?: "none" | "load";
  /** Seconds for the drawing. */
  duration?: number;
  className?: string;
  /** Empty string hides it from screen readers. */
  label?: string;
  strokeWidth?: number;
};

/** One line around many dots. Colours come from --kolam-line and --kolam-dot. */
export function Kolam({
  text,
  rings = 5,
  draw = "none",
  duration = 2.4,
  className,
  label = `A kolam drawn for ${text}`,
  strokeWidth = 13,
}: Props) {
  const { paths, dots, size } = makeKolam(text, rings);
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  return (
    <svg
      viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`}
      className={`kolam ${draw === "load" ? "kolam-draw" : ""} ${className ?? ""}`}
      style={{ "--draw-time": `${duration}s` } as React.CSSProperties}
      {...a11y}
    >
      {dots.map((d) => (
        <circle key={`${d.x},${d.y}`} cx={d.x} cy={d.y} r={12} className="kolam-dot" />
      ))}
      {paths.map((d) => (
        <path key={d} d={d} pathLength={1} strokeWidth={strokeWidth} className="kolam-line" />
      ))}
    </svg>
  );
}
