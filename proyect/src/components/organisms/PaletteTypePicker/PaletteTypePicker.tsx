import { useId } from "react";
import type { PaletteMode, PaletteModeId } from "../../../lib/paletteModes";
import {
  PaletteTypeOption,
  type PaletteTypeLayout,
} from "../../molecules/PaletteTypeOption/PaletteTypeOption";
import "./PaletteTypePicker.css";

/** The inline group sizes and the two stacked rows of the phone menu. */
export type PaletteTypePickerLayout = Extract<
  PaletteTypeLayout,
  "label" | "cell" | "row" | "row-compact"
>;

export interface PaletteTypePickerProps {
  modes: readonly PaletteMode[];
  value: PaletteModeId;
  onChange: (id: PaletteModeId) => void;
  /** `label` on desktop, `cell` on tablet, rows inside the phone menu. */
  layout?: PaletteTypePickerLayout;
  /**
   * Pointer entered or left a mode, or focus moved (`mode.id`, then `null`).
   * The page uses it to preview that mode in `PaletteTypeCaption`.
   */
  onPreview?: (id: PaletteModeId | null) => void;
}

/**
 * The five palette types as one radio group.
 *
 * A fieldset of real radios rather than five buttons: one tab stop for the
 * group, arrow keys inside it, and a selected state that assistive tech reports
 * as "checked" without any `aria-*` of ours. The caption is a sibling, not a
 * child, because the design puts it beside the group on desktop and under it
 * (next to Generate) on tablet.
 */
export function PaletteTypePicker({
  modes,
  value,
  onChange,
  layout = "label",
  onPreview,
}: PaletteTypePickerProps) {
  const groupName = useId();

  return (
    <fieldset className="palette-type-picker" data-layout={layout}>
      <legend className="sr-only">Palette type</legend>
      {modes.map((mode) => (
        <PaletteTypeOption
          key={mode.id}
          mode={mode}
          layout={layout}
          name={groupName}
          checked={mode.id === value}
          onChange={onChange}
          onPreview={onPreview}
        />
      ))}
    </fieldset>
  );
}
