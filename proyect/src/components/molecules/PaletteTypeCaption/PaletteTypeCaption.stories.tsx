import preview from "../../../../.storybook/preview";
import { expect } from "storybook/test";
import { PALETTE_MODES } from "../../../lib/paletteModes";
import { PaletteTypeCaption } from "./PaletteTypeCaption";

const meta = preview.meta({
  component: PaletteTypeCaption,
  tags: ["ai-generated"],
  parameters: { layout: "centered" },
});

const analogous = PALETTE_MODES.find((mode) => mode.id === "analogous")!;
const complementary = PALETTE_MODES.find(
  (mode) => mode.id === "complementary",
)!;

/** The selected mode: its description alone, because the group already shows which it is. */
export const Selected = meta.story({
  args: { mode: analogous, selected: "analogous" },
});

/** A previewed mode leads with its name, so the copy says which mode it is about. */
export const Previewing = meta.story({
  args: { mode: complementary, selected: "analogous" },
});

/** Picking a different type adds the green hint until the next Generate. */
export const Pending = meta.story({
  args: { mode: analogous, selected: "analogous", pending: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Press Generate/)).toBeVisible();
  },
});

/** Tablet: one size down, in the row with Generate. */
export const Tablet = meta.story({
  args: { mode: analogous, selected: "analogous", size: "sm" },
});

export const Dark = meta.story({
  globals: { theme: "dark" },
  args: { mode: analogous, selected: "analogous" },
});
