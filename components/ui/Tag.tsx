import type { ComponentPropsWithoutRef } from "react";

type TagProps = ComponentPropsWithoutRef<"span"> & {
  /** Ink background with orange text: the first tag of a process step. */
  filled?: boolean;
};

export function Tag({ filled = false, className = "", ...rest }: TagProps) {
  const look = filled ? "border-ink bg-ink text-orange" : "border-current";
  return (
    <span
      className={`label inline-flex h-[max(1rem,16px)] items-center border px-2 leading-none whitespace-nowrap ${look} ${className}`}
      {...rest}
    />
  );
}
