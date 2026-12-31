const PATHS = {
  right: "M1 8H15M9 2L15 8L9 14",
  left: "M15 8H1M7 2L1 8L7 14",
  "up-right": "M3 13L13 3M4 3H13V12",
};

/** Drawn arrow. The web fonts do not include arrow characters. */
export function Arrow({ direction = "right" }: { direction?: keyof typeof PATHS }) {
  return (
    <svg viewBox="0 0 16 16" width="1em" height="1em" fill="none" aria-hidden="true" focusable="false">
      <path d={PATHS[direction]} stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
