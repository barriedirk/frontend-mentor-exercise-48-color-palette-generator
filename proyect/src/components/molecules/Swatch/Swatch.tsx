import type { CSSProperties, HTMLAttributes } from "react";
import { Icon } from "../../atoms/Icon/Icon";
import { SwatchCopyHex } from "../SwatchCopyHex/SwatchCopyHex";
import { SwatchLock } from "../SwatchLock/SwatchLock";
import "./Swatch.css";

/**
 * The ink a swatch uses for everything that sits on its colour:
 *
 * - `dark` — dark ink on a light swatch (`#EEE8DF`).
 * - `light` — light ink on a dark swatch (`#B6363F`).
 */
export type SwatchInk = "dark" | "light";

/**
 * Where the swatch lives, which decides how its parts compose:
 *
 * - `palette` — 5 columns or 5 rows on the Palette tab: the code and the
 *   labelled lock. Rows narrow enough to lose the word show the 40px circle.
 * - `preview` — the Preview strip: the small code and the icon lock, or the
 *   compact lock alone when the strip's cells get too narrow.
 */
export type SwatchContext = "palette" | "preview";

export interface SwatchProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "color"> {
  /** The swatch's six-digit code, without `#`: `#EEE8DF` is `"EEE8DF"`. */
  hex: string;
  /** The ink chosen for the swatch by contrast, not by page theme. */
  ink?: SwatchInk;
  /** Which set of layouts this swatch can take. */
  context?: SwatchContext;
  /** Whether the colour is locked. The caller owns this, the palette store. */
  locked?: boolean;
  /**
   * The page's clipboard call succeeded, so the code shows a tick. The page
   * owns the 1.2s tick and the toast; a refusal leaves this off.
   */
  copied?: boolean;
  /** Ask the page to flip `locked`; the swatch never stores it. */
  onToggleLock?: () => void;
  /** Ask the page to copy this colour; the swatch never touches the clipboard. */
  onCopy?: () => void;
  /** Ask the page to edit this colour (opens the edit dialog). */
  onEdit?: () => void;
}

/**
 * One colour: its lock and its hex code on the colour itself.
 *
 * This is the one molecule that composes other molecules. `SwatchLock` and
 * `SwatchCopyHex` are parts of the same vertical slice: they only mean
 * something inside a colour, and moving the arrangement up to an organism
 * would push the palette's grid into the page. The exception is recorded in
 * `AGENTS.md` and `PROGRESS.md`.
 *
 * The layout is CSS, not a prop. Figma needs six `Layout` variants because a
 * component cannot reflow; here the swatch is an inline-size container, so the
 * same DOM becomes a column, a row or one of the three strips at the sizes the
 * design uses. The code and the lock are in the spec's tab order (Lock first)
 * in every layout; in rows the lock sits on the right visually, a deliberate
 * exception to "never reorder focusable content" because the pair's order
 * carries no meaning and a stable order is better for keyboard users.
 *
 * The colour comes from the palette, so it is an inline custom property rather
 * than a token. `ink` is a prop because contrast is the page's decision.
 */
export function Swatch({
  hex,
  ink = "dark",
  context = "palette",
  locked = false,
  copied = false,
  onToggleLock,
  onCopy,
  onEdit,
  className,
  style,
  ...rest
}: SwatchProps) {
  return (
    <div
      {...rest}
      className={className ? `swatch ${className}` : "swatch"}
      data-context={context}
      data-ink={ink}
      style={
        {
          "--swatch-color": `#${hex}`,
          ...style,
        } as CSSProperties
      }
    >
      <div className="swatch__body">
        {/* The spec's order: Lock, then its hex code, from well to well. */}
        <SwatchLock
          hex={hex}
          ink={ink}
          locked={locked}
          size={context === "preview" ? "compact" : "labelled"}
          onClick={onToggleLock}
        />
        <SwatchCopyHex
          hex={hex}
          ink={ink}
          copied={copied}
          size={context === "preview" ? "small" : "large"}
          showIcon={context === "palette"}
          onClick={onCopy}
        />
        {context === "palette" && onEdit ? (
          <button
            type="button"
            className="swatch__edit"
            aria-label={`Edit #${hex}`}
            aria-haspopup="dialog"
            onClick={onEdit}
          >
            <Icon name="edit" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
