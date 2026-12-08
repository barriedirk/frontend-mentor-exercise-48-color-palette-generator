import type { ComponentType } from "react";
import preview from "../../../../.storybook/preview";
import { expect, fn } from "storybook/test";
import { PALETTE_MODES } from "../../../lib/paletteModes";
import { PaletteTypeOption } from "./PaletteTypeOption";
import "./PaletteTypeOption.stories.css";

const meta = preview.meta({
  component: PaletteTypeOption,
  tags: ["ai-generated"],
  parameters: { layout: "centered" },
});

const analogous = PALETTE_MODES.find((mode) => mode.id === "analogous")!;
const triadic = PALETTE_MODES.find((mode) => mode.id === "triadic")!;

/* A row fills its container; the phone menu is 343 wide inside its padding. */
const inMenuColumn = (Story: ComponentType) => (
  <div className="palette-type-option-menu-column">
    <Story />
  </div>
);

/** Desktop: 32px diagram over a 13px label, 69 high. */
export const Label = meta.story({
  args: { mode: analogous, name: "palette-type" },
  play: async ({ canvas }) => {
    const radio = canvas.getByRole("radio", { name: "Analogous" });
    await expect(radio).not.toBeChecked();
    // The description is the radio's, not loose text next to it.
    await expect(radio).toHaveAccessibleDescription(
      "Calm colours that sit side by side",
    );
  },
});

export const LabelSelected = meta.story({
  args: { mode: analogous, name: "palette-type", checked: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("radio", { name: "Analogous" }),
    ).toBeChecked();
  },
});

/** Tablet: the same layout with the 24px diagram, 61 high. */
export const Cell = meta.story({
  args: { mode: analogous, name: "palette-type", layout: "cell" },
});

/** Phone menu: diagram beside the name and its description, 61 high. */
export const Row = meta.story({
  args: { mode: analogous, name: "palette-type", layout: "row" },
  decorators: [inMenuColumn],
});

/** The selected row adds the fill, the ring and the tick, so it is not colour alone. */
export const RowSelected = meta.story({
  args: {
    mode: analogous,
    name: "palette-type",
    layout: "row",
    checked: true,
  },
  decorators: [inMenuColumn],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("radio", { name: "Analogous" }),
    ).toBeChecked();
  },
});

/** Compact is the 53px row, for menus with all five modes on screen at once. */
export const RowCompact = meta.story({
  args: { mode: triadic, name: "palette-type", layout: "row-compact" },
  decorators: [inMenuColumn],
});

/**
 * Pointer and focus both preview a mode: the caller gets the id, then `null`
 * when the pointer or focus leaves, so its caption can fall back to the
 * selected mode. A click selects it and nothing else changes.
 */
export const Preview = meta.story({
  args: {
    mode: analogous,
    name: "palette-type",
    onPreview: fn(),
    onChange: fn(),
  },
  play: async ({ canvas, userEvent, args }) => {
    const radio = canvas.getByRole("radio", { name: "Analogous" });

    await userEvent.hover(radio);
    await expect(args.onPreview).toHaveBeenLastCalledWith("analogous");

    await userEvent.unhover(radio);
    await expect(args.onPreview).toHaveBeenLastCalledWith(null);

    await userEvent.click(radio);
    await expect(args.onChange).toHaveBeenCalledWith("analogous");
  },
});

export const Dark = meta.story({
  globals: { theme: "dark" },
  args: {
    mode: analogous,
    name: "palette-type",
    layout: "row",
    checked: true,
  },
  decorators: [inMenuColumn],
});
