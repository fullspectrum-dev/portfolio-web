import type { ComponentPropsWithoutRef } from "react";
import { Arrow } from "./Arrow";
import styles from "./Button.module.css";

type ButtonProps = ComponentPropsWithoutRef<"a"> & {
  href: string;
  variant?: "primary" | "outline" | "inverse";
};

/**
 * Link that looks like a button. Web links open in a new tab.
 * Parts for the hover motion: [data-btn-fill], [data-btn-label],
 * [data-btn-arrow="out"] (visible) and [data-btn-arrow="in"] (waits at the left).
 */
export function Button({ href, variant = "primary", className = "", children, ...rest }: ButtonProps) {
  const external = /^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};

  return (
    <a
      href={href}
      data-cube="button"
      data-variant={variant}
      className={`label ${styles.button} ${className}`}
      {...external}
      {...rest}
    >
      <span className={styles.fill} data-btn-fill="" aria-hidden="true" />
      <span className={styles.text} data-btn-label="">
        {children}
      </span>
      <span className={styles.arrows} aria-hidden="true">
        <span data-btn-arrow="out">
          <Arrow />
        </span>
        <span data-btn-arrow="in">
          <Arrow />
        </span>
      </span>
    </a>
  );
}
