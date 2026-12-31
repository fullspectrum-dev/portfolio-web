import type { ComponentPropsWithoutRef } from "react";

type SectionLabelProps = ComponentPropsWithoutRef<"p"> & {
  /** Two digits, for example "02". */
  no: string;
};

/** `(02) — How I work` */
export function SectionLabel({ no, className = "", children, ...rest }: SectionLabelProps) {
  return (
    <p className={`label text-fg-muted ${className}`} {...rest}>
      <span className="text-accent">({no})</span> — {children}
    </p>
  );
}
