"use client";

/** Keeps the last project you pointed at or focused marked, so its picture stays. */
export function ProjectList({ children, ...rest }: React.ComponentProps<"ul">) {
  const choose = (event: React.SyntheticEvent<HTMLUListElement>) => {
    const row = (event.target as Element).closest("li");
    if (!row || row.hasAttribute("data-active")) return;
    for (const other of event.currentTarget.children) other.toggleAttribute("data-active", other === row);
  };
  return (
    <ul onPointerOver={choose} onFocus={choose} {...rest}>
      {children}
    </ul>
  );
}
