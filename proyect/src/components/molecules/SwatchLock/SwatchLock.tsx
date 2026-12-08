import type { ButtonHTMLAttributes } from "react";
import { Icon } from "../../atoms/Icon/Icon";
import "./SwatchLock.css";

/**
 * The ink a swatch uses for everything that sits on its colour:
 *
 * - `dark` — dark ink on a light swatch (`#EEE8DF`).
 * - `light` — light ink on a dark swatch (`#B6363F`).
 */
export type SwatchLockInk = "dark" | "light";

/**
 * - `labelled` — the 122 × 40 pill in a column swatch: padlock plus "Lock".
 * - `icon` — the 40 × 40 circle in rows and strips: padlock only.
 * - `compact` — the whole 64 × 56 tile in the phone preview strip: a 32px
 *   dot holding the padlock.
 * - `compact-small` — the same tile at the landscape row's height: a 20px dot
 *   with a 16px padlock.
 */
export type SwatchLockSize = "labelled" | "icon" | "compact" | "compact-small";

export interface SwatchLockProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "children" | "aria-pressed"
  > {
  /** The swatch's six-digit code, without `#`: `#EEE8DF` is `"EEE8DF"`. */
  hex: string;
  /** Whether the colour is locked. The caller owns this, the palette store. */
  locked?: boolean;
  /** The ink chosen for the swatch the lock sits on. */
  ink?: SwatchLockInk;
  size?: SwatchLockSize;
}

/**
 * The lock on a single colour: a toggle button, named after its swatch.
 *
 * The visible word and the accessible name come from the same content, with
 * the hex code added as visually hidden text: "Lock #EEE8DF" or, when locked,
 * "Locked #EEE8DF". An `aria-label` would read the same, but it could drift
 * from the word on screen; this cannot.
 *
 * Both padlocks are in the DOM and CSS shows one. That is what lets a mouse
 * preview the next state — closed over an unlocked lock, open over a locked one
 * — without React state that a tap would have to clear. The preview lives in a
 * hover-capable media query, so a touch screen never keeps the wrong padlock.
 */
export function SwatchLock({
  hex,
  locked = false,
  ink = "dark",
  size = "labelled",
  className,
  ...rest
}: SwatchLockProps) {
  const compact = size === "compact" || size === "compact-small";
  const iconSize = size === "compact-small" ? 16 : 20;

  const icons = (
    <>
      {/* Decorative: the button's name is the word plus the hidden hex. */}
      <Icon
        name="lock-open"
        size={iconSize}
        className="swatch-lock__icon swatch-lock__icon--open"
      />
      <Icon
        name="lock-closed"
        size={iconSize}
        className="swatch-lock__icon swatch-lock__icon--closed"
      />
    </>
  );

  return (
    <button
      type="button"
      {...rest}
      aria-pressed={locked}
      className={className ? `swatch-lock ${className}` : "swatch-lock"}
      data-ink={ink}
      data-size={size}
      data-locked={locked || undefined}
    >
      {compact ? <span className="swatch-lock__dot">{icons}</span> : icons}

      <span
        className={
          size === "labelled" ? "swatch-lock__label" : "sr-only"
        }
      >
        {locked ? "Locked" : "Lock"}
      </span>
      <span className="sr-only"> #{hex}</span>
    </button>
  );
}
