import type { HTMLAttributes } from "react";
import "./RoleLabel.css";

export interface RoleLabelProps extends HTMLAttributes<HTMLDivElement> {
  /** The role's name, as the sample page uses it: "Page", "Cards", … */
  label: string;
  /**
   * The code of the colour above this label, without `#`. When the strip hides
   * its own code, this label carries it instead.
   */
  hex?: string;
  /** Ask the page to copy this colour; the label never touches the clipboard. */
  onCopy?: () => void;
}

/**
 * One colour role: its name, and its code when the strip cannot hold it.
 *
 * The Preview strip trades the code between two places as the window narrows.
 * In the 259px cells the code sits inside the colour, so this is just the name.
 * At 131–179 the swatch keeps only its lock circle and the code moves under it.
 * Below 100 even this row has no room and only the name remains.
 *
 * Figma draws those as the `Role label` set's three layouts. Here the label is
 * an inline-size container, so the same DOM takes all three: no `layout` prop
 * and no page media query. The thresholds are the cells `Swatch` already uses
 * (180 and 100), not new breakpoints.
 */
export function RoleLabel({
  label,
  hex,
  onCopy,
  className,
  ...rest
}: RoleLabelProps) {
  return (
    <div
      {...rest}
      className={className ? `role-label ${className}` : "role-label"}
    >
      {/* The container cannot style itself, so the layout lives one level in,
          exactly as `Swatch` keeps its rules on `__body`. */}
      <div className="role-label__content">
        <span className="role-label__name">{label}</span>

        {hex && (
          // The visible code carries the name, with the verb in `sr-only`, as
          // `SwatchCopyHex` does: "Copy #EEE8DF".
          <button type="button" className="role-label__code" onClick={onCopy}>
            <span className="sr-only">Copy </span>#{hex}
          </button>
        )}
      </div>
    </div>
  );
}
