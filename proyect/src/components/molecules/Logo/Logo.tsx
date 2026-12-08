import "./Logo.css";
import { WORDMARK_PATH } from "./wordmark";

/**
 * The three logo variants the design ships, named after their breakpoint.
 * `lg` is the desktop `logo` component (Figma 61:781).
 */
export type LogoSize = "lg" | "md" | "sm";

export interface LogoProps {
  /** Wordmark height: 34px desktop, 31px tablet, 29px mobile. */
  size?: LogoSize;
  /** Position from the parent organism; the molecule owns nothing but its internals. */
  className?: string;
}

/**
 * Brand lockup: wordmark + the five palette dots.
 *
 * The dots are not props. They read `--swatch-1…5`, which the palette owner
 * sets once on a container, so the logo follows the palette without a single
 * render. The fallbacks are the design's first palette, which keeps the logo
 * correct in isolation (docs, stories) and before the store exists.
 */
const DOTS = [1, 2, 3, 4, 5] as const;

export function Logo({ size = "lg", className }: LogoProps) {
  return (
    <span
      className={className ? `logo ${className}` : "logo"}
      data-size={size}
      role="img"
      aria-label="paintbox"
    >
      {/* Decorative: the accessible name lives on the wrapper, once. */}
      <svg
        className="logo__wordmark"
        viewBox="0 0 119 34"
        aria-hidden="true"
        focusable="false"
      >
        <path d={WORDMARK_PATH} fill="currentColor" />
      </svg>

      <span className="logo__dots" aria-hidden="true">
        {DOTS.map((index) => (
          <span key={index} className="logo__dot" data-swatch={index} />
        ))}
      </span>
    </span>
  );
}
