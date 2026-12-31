import styles from "./StatusDot.module.css";

/** Orange dot with a ring that grows and fades. */
export function StatusDot() {
  return (
    <span className="relative size-2 flex-none" aria-hidden="true">
      <span className="absolute inset-0 rounded-full bg-orange" />
      <span className={`absolute inset-0 rounded-full border border-orange ${styles.ring}`} data-status-ring="" />
    </span>
  );
}
