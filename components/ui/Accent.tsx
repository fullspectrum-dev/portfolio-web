type AccentProps = {
  /** Text from content/site.ts. The part between stars becomes the serif italic. */
  text: string;
  /** `orange` only in the hero, the footer and the big quote. */
  tone?: "orange" | "inherit";
};

/** Phrases up to this length move to the next line as a whole. Only a phrase wider than its column breaks. */
const SHORT_PHRASE = 2;

export function Accent({ text, tone = "inherit" }: AccentProps) {
  // With one capture group, split() puts the starred parts at the odd places.
  return text.split(/\*([^*]+)\*/).map((part, i) => {
    if (i % 2 === 0) return part;
    const color = tone === "orange" ? " text-orange" : "";
    const box = part.trim().split(/\s+/).length <= SHORT_PHRASE ? " inline-block max-w-full" : "";
    return (
      <em key={i} className={`accent-word${color}${box}`}>
        {part}
      </em>
    );
  });
}
