import type { PaletteMode, PaletteModeId } from "../../../lib/paletteModes";
import "./PaletteTypeCaption.css";

export interface PaletteTypeCaptionProps {
  /** The mode to describe: the selected one, or the one being previewed. */
  mode: PaletteMode;
  /** The selected mode; when it differs, the caption leads with the name. */
  selected: PaletteModeId;
  /** A different type was picked and the palette has not been poured yet. */
  pending?: boolean;
  /** `md` beside the desktop group, `sm` on tablet. */
  size?: "md" | "sm";
  className?: string;
}

/**
 * The line of copy that explains a palette type.
 *
 * Hidden from assistive tech on purpose: every radio already carries its own
 * description (`aria-describedby`), and the preview changes on hover, so a live
 * region here would repeat the same words at the wrong moment. Picking a mode
 * is announced by the page instead.
 */
export function PaletteTypeCaption({
  mode,
  selected,
  pending = false,
  size = "md",
  className,
}: PaletteTypeCaptionProps) {
  const showName = mode.id !== selected;

  return (
    <div
      className={
        className ? `palette-type-caption ${className}` : "palette-type-caption"
      }
      data-size={size}
      aria-hidden="true"
    >
      {/* Keep the name and the pending hint in the flow. Showing/hiding them on
          hover or on arrow-key selection used to change the caption height and
          make the 5-row palette column "jump". */}
      <span
        className="palette-type-caption__name"
        aria-hidden={showName ? undefined : "true"}
        style={{ visibility: showName ? "visible" : "hidden" }}
      >
        {showName ? mode.name : "\u00A0"}
      </span>
      <span
        className="palette-type-caption__pending"
        aria-hidden={pending ? undefined : "true"}
        style={{ visibility: pending ? "visible" : "hidden" }}
      >
        Press Generate to use it
      </span>
      <span className="palette-type-caption__description">
        {mode.description}
      </span>
    </div>
  );
}
