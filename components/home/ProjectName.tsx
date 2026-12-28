import styles from "./ProjectName.module.css";

const vars = (values: Record<string, number>) => values as React.CSSProperties;

/** Sizes names so the longest one fills its line. Past 18 letters a name wraps instead of shrinking. */
export const nameFit = (names: string[]) =>
  vars({ "--chars": Math.min(Math.max(...names.map((n) => n.length), 7), 18) });

/** Put nameFit() on a parent, and --room (the width to fill) in its CSS. */
export function ProjectName({ name }: { name: string }) {
  const longestWord = Math.max(...name.split(/\s+/).map((word) => word.length));
  return (
    <span className={styles.name} style={vars({ "--word": Math.max(longestWord, 1) })}>
      {name}
    </span>
  );
}
