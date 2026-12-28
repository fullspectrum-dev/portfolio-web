import styles from "./LogoDraw.module.css";

/**
 * The logo. The S draws itself once when the site opens.
 * The path and dots are exactly those of public/brand/mark-color-on-dark.svg.
 * The name is the original logo file with its mark clipped away, so both always line up.
 */
export function LogoDraw({ className = "" }: { className?: string }) {
  return (
    <span className={`${styles.logo} ${className}`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-on-dark.svg" alt="" width={1011.3} height={232} className={styles.name} />
      <svg viewBox="-60 -116 1011.3 232" className={styles.mark}>
        <g transform="scale(0.4)">
          <path
            d="M95.11 -172.32A100 100 0 1 0 -70.71 -70.71L70.71 70.71A100 100 0 1 1 -95.11 172.32"
            pathLength={1}
            strokeWidth={58}
          />
          <circle cy={-141.42} r={27} />
          <circle cy={141.42} r={27} />
        </g>
      </svg>
    </span>
  );
}
