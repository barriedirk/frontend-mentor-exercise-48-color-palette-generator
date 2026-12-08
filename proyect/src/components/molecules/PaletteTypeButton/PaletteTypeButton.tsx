import type { ButtonHTMLAttributes } from "react";
import type { PaletteMode } from "../../../lib/paletteModes";
import { Icon } from "../../atoms/Icon/Icon";
import "./PaletteTypeButton.css";

/**
 * The two widths of the `Palette type button` component set:
 *
 * - `default` — 236 wide, the phone header.
 * - `rail`    — 176 wide, 4px tighter: 12/8 padding and a 4px gap.
 */
export type PaletteTypeButtonLayout = "default" | "rail";

export interface PaletteTypeButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** The mode whose diagram and name the button shows. */
  mode: PaletteMode;
  layout?: PaletteTypeButtonLayout;
  /**
   * A mode was picked and the palette has not been poured yet: the small line
   * reads "Tap Generate" in the pending colour. Figma calls this axis Waiting.
   */
  pending?: boolean;
}

/** ARIA booleans arrive as `true` or `"true"`, depending on the caller. */
function isOn(value: boolean | "true" | "false" | "mixed" | undefined) {
  return value === true || value === "true";
}

/**
 * The phone control that opens the palette-type menu.
 *
 * It is a disclosure, so its open ring follows `aria-expanded` instead of a
 * second prop: the picture and what a screen reader announces cannot drift
 * apart. The caller owns the state and passes `onClick`, `aria-controls` and
 * the popover itself; this component only draws the trigger.
 *
 * The two visible lines are the button's accessible name: the small line plus
 * the mode, e.g. "Palette type Analogous" or "Tap Generate Analogous". The
 * content carries the name instead of an `aria-label`, so what a screen reader
 * hears is exactly what is on screen and cannot drift from it. Picking a mode
 * is announced by the page; this trigger only says which mode is showing.
 */
export function PaletteTypeButton({
  mode,
  layout = "default",
  pending = false,
  className,
  ...rest
}: PaletteTypeButtonProps) {
  const open = isOn(rest["aria-expanded"]);

  return (
    <button
      type="button"
      {...rest}
      aria-expanded={rest["aria-expanded"] ?? false}
      className={
        className ? `palette-type-button ${className}` : "palette-type-button"
      }
      data-layout={layout}
      data-open={open || undefined}
      data-pending={pending || undefined}
    >
      <Icon
        name={`mode-${mode.id}`}
        size={24}
        className="palette-type-button__diagram"
      />

      <span className="palette-type-button__text">
        {/* The trailing space is not cosmetic: axe joins adjacent spans without
            one when it checks that visible text is part of the name. */}
        <span className="palette-type-button__hint">
          {pending ? "Tap Generate" : "Palette type"}{" "}
        </span>
        <span className="palette-type-button__name">{mode.name}</span>
      </span>

      {/* Direction only: the button's name already says what it opens. */}
      <Icon name="chevron-up" className="palette-type-button__chevron" />
    </button>
  );
}
