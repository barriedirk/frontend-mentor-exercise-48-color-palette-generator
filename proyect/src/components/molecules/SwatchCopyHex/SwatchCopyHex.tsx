import type { ButtonHTMLAttributes } from "react";
import { Icon } from "../../atoms/Icon/Icon";
import "./SwatchCopyHex.css";

/**
 * The ink a swatch uses for everything that sits on its colour:
 *
 * - `dark` — dark ink on a light swatch (`#EEE8DF`).
 * - `light` — light ink on a dark swatch (`#B6363F`).
 */
export type SwatchCopyHexInk = "dark" | "light";

/**
 * - `large` — the 28/600 code in the column and row swatches.
 * - `small` — the 22/700 code in the Preview strip.
 */
export type SwatchCopyHexSize = "large" | "small";

export interface SwatchCopyHexProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** The swatch's six-digit code, without `#`: `#EEE8DF` is `"EEE8DF"`. */
  hex: string;
  /** The ink chosen for the swatch the code sits on. */
  ink?: SwatchCopyHexInk;
  size?: SwatchCopyHexSize;
  /**
   * Whether to show the copy/check icon. The Preview strip hides it, as the
   * design does: there the code alone is the whole target.
   */
  showIcon?: boolean;
  /**
   * The page's clipboard call succeeded, so the icon is a check. The page owns
   * the 1.2s tick and the toast; a refusal leaves this off.
   */
  copied?: boolean;
}

/**
 * A swatch's hex code and copy icon as one control, named "Copy #EEE8DF".
 *
 * The code and the icon are not two buttons: the interaction spec gives them
 * one tab stop and one action. The visible code is part of the accessible
 * name, with the verb added as visually hidden text; an `aria-label` would
 * read the same but could drift from the code on screen.
 *
 * The design's hover underlines the code and fills the icon's circle with the
 * swatch's ink at 15%. Both live behind a fine-pointer media query, so a touch
 * screen never keeps a hover state after a tap. Keyboard focus shows the same
 * 2/3/2 ink ring as the lock, which replaces the shared violet outline.
 *
 * This component does not call the clipboard. `copied` is controlled by the
 * page, exactly like `CopyOption`: a failed copy then cannot show a tick.
 */
export function SwatchCopyHex({
  hex,
  ink = "dark",
  size = "large",
  showIcon = true,
  copied = false,
  className,
  ...rest
}: SwatchCopyHexProps) {
  return (
    <button
      type="button"
      {...rest}
      className={
        className ? `swatch-copy-hex ${className}` : "swatch-copy-hex"
      }
      data-ink={ink}
      data-size={size}
      data-copied={copied || undefined}
    >
      <span className="sr-only">Copy </span>
      <span className="swatch-copy-hex__value">#{hex}</span>

      {showIcon && (
        // Decorative: the button already says what it copies. The page's toast
        // announces the result, so the tick is not the only feedback.
        <span className="swatch-copy-hex__icon">
          <Icon name={copied ? "check" : "copy"} />
        </span>
      )}
    </button>
  );
}
