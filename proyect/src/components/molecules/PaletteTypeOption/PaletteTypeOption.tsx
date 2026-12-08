import { useId } from "react";
import type { PaletteMode, PaletteModeId } from "../../../lib/paletteModes";
import { Icon } from "../../atoms/Icon/Icon";
import "./PaletteTypeOption.css";

export type { PaletteMode, PaletteModeId };

/**
 * The four sizes of the `Palette type` component set:
 *
 * - `label`       — desktop: icon over a small label, 69 high.
 * - `cell`        — tablet: the same idea with a 24px icon, 61 high.
 * - `row`         — icon beside name + description, 61 high.
 * - `row-compact` — the row with 4px block padding, 53 high.
 *
 * `row` and `row-compact` are what the phone menu uses.
 */
export type PaletteTypeLayout = "label" | "cell" | "row" | "row-compact";

export interface PaletteTypeOptionProps {
  mode: PaletteMode;
  layout?: PaletteTypeLayout;
  /** The radio group's name. Every option in one group needs the same one. */
  name: string;
  checked?: boolean;
  onChange?: (id: PaletteModeId) => void;
  /**
   * The pointer entered or the radio took focus (`mode.id`), or left (`null`).
   * The picker uses it to preview a mode's description in its caption.
   */
  onPreview?: (id: PaletteModeId | null) => void;
}

export function PaletteTypeOption({
  mode,
  layout = "label",
  name,
  checked = false,
  onChange,
  onPreview,
}: PaletteTypeOptionProps) {
  const descriptionId = useId();
  const isRow = layout === "row" || layout === "row-compact";

  return (
    <label
      className="palette-type-option"
      data-layout={layout}
      onMouseEnter={() => onPreview?.(mode.id)}
      onMouseLeave={() => onPreview?.(null)}
      onFocus={() => onPreview?.(mode.id)}
      onBlur={() => onPreview?.(null)}
    >
      {/* A real radio: arrow keys, wrapping and "one tab stop per group" come
          from the browser instead of from key handlers we would have to write.
          It is also the hit target and the focus ring, stretched over the box. */}
      <input
        className="palette-type-option__input"
        type="radio"
        name={name}
        value={mode.id}
        checked={checked}
        onChange={() => onChange?.(mode.id)}
        aria-describedby={descriptionId}
      />

      <Icon
        name={`mode-${mode.id}`}
        size={layout === "label" ? 32 : 24}
        className="palette-type-option__diagram"
      />

      {isRow ? (
        <span className="palette-type-option__text">
          <span className="palette-type-option__name">
            <span className="palette-type-option__label">{mode.name}</span>
            {/* The tick is the selected state's second cue after the ring:
                a second shape, so the state is not colour alone. */}
            {checked && <Icon name="check" />}
          </span>
          {/* Visual only: the label already names the option, and the hidden
              copy below is the description a screen reader reads instead. */}
          <span className="palette-type-option__description" aria-hidden="true">
            {mode.description}
          </span>
        </span>
      ) : (
        <span className="palette-type-option__label">{mode.name}</span>
      )}

      <span id={descriptionId} hidden>
        {mode.description}
      </span>
    </label>
  );
}
