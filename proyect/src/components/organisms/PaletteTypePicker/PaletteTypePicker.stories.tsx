import { useState } from "react";
import preview from "../../../../.storybook/preview";
import { expect } from "storybook/test";
import { PALETTE_MODES } from "../../../lib/paletteModes";
import type { PaletteModeId } from "../../../lib/paletteModes";
import { Icon } from "../../atoms/Icon/Icon";
import { Button } from "../../atoms/Button/Button";
import { PaletteTypeCaption } from "../../molecules/PaletteTypeCaption/PaletteTypeCaption";
import { PaletteTypePicker } from "./PaletteTypePicker";
import "./PaletteTypePicker.stories.css";

const meta = preview.meta({
  component: PaletteTypePicker,
  tags: ["ai-generated"],
  parameters: { layout: "padded" },
});

/** The design's starting palette is analogous, so nothing is waiting at rest. */
const GENERATED: PaletteModeId = "analogous";

/**
 * The page owns both the picked mode and the mode the colours on screen were
 * made with, so the hint clears on the next Generate. This wrapper is that
 * page in miniature; the real one also pours the wells.
 */
function ControlsDemo({
  layout = "label",
  withGenerate = true,
}: {
  layout?: "label" | "cell";
  withGenerate?: boolean;
}) {
  const [value, setValue] = useState<PaletteModeId>(GENERATED);
  const [hovered, setHovered] = useState<PaletteModeId | null>(null);
  const shown =
    PALETTE_MODES.find((mode) => mode.id === (hovered ?? value)) ??
    PALETTE_MODES[0]!;

  return (
    <div className="palette-type-demo" data-layout={layout}>
      <PaletteTypePicker
        modes={PALETTE_MODES}
        value={value}
        layout={layout}
        onChange={setValue}
        onPreview={setHovered}
      />
      <PaletteTypeCaption
        mode={shown}
        selected={value}
        pending={value !== GENERATED}
        size={layout === "label" ? "md" : "sm"}
      />
      {withGenerate && (
        <Button
          variant="primary"
          size="lg"
          icon={<Icon name="generate" />}
          shortcut="Space"
        >
          Generate
        </Button>
      )}
    </div>
  );
}

export const Desktop = meta.story({
  render: () => <ControlsDemo />,
  play: async ({ canvas }) => {
    // The five modes are one group, named by its legend.
    await expect(
      canvas.getByRole("group", { name: "Palette type" }),
    ).toBeVisible();
    await expect(canvas.getAllByRole("radio")).toHaveLength(5);
    await expect(
      canvas.getByRole("radio", { name: "Analogous" }),
    ).toBeChecked();
    // Each radio also carries this sentence in a hidden span, so the caption's
    // copy is matched by class rather than by text alone.
    await expect(
      canvas.getByText("Calm colours that sit side by side", {
        selector: ".palette-type-caption__description",
      }),
    ).toBeVisible();
  },
});

/** Tablet: the `cell` size, with the group over the caption and Generate. */
export const Tablet = meta.story({
  render: () => <ControlsDemo layout="cell" />,
});

/** The phone menu stacks the same five radios as 61px rows. */
export const Rows = meta.story({
  render: () => (
    <div className="palette-type-rows">
      <PaletteTypePicker
        modes={PALETTE_MODES}
        value={GENERATED}
        layout="row"
        onChange={() => {}}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("radio")).toHaveLength(5);
    await expect(
      canvas.getByRole("radio", { name: "Analogous" }),
    ).toBeChecked();
  },
});

/**
 * Hovering a mode previews it without selecting it: the caption leads with the
 * hovered mode's name, and leaving brings back the selected mode's line.
 */
export const HoverPreview = meta.story({
  render: () => <ControlsDemo />,
  play: async ({ canvas, userEvent }) => {
    const selected = canvas.getByRole("radio", { name: "Analogous" });
    const random = canvas.getByRole("radio", { name: "Random" });

    await userEvent.hover(random);
    await expect(
      canvas.getByText("Random", { selector: ".palette-type-caption__name" }),
    ).toBeVisible();
    await expect(
      canvas.getByText("Anything goes, a surprise every time", {
        selector: ".palette-type-caption__description",
      }),
    ).toBeVisible();
    await expect(selected).toBeChecked();

    await userEvent.unhover(random);
    await expect(
      canvas.getByText("Calm colours that sit side by side", {
        selector: ".palette-type-caption__description",
      }),
    ).toBeVisible();
  },
});

/** Picking a mode keeps the palette on screen; the hint asks for Generate. */
export const ChangeMode = meta.story({
  render: () => <ControlsDemo />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "Triadic" }));

    await expect(
      canvas.getByRole("radio", { name: "Triadic" }),
    ).toBeChecked();
    await expect(
      canvas.getByText(/A bold mix built/, {
        selector: ".palette-type-caption__description",
      }),
    ).toBeVisible();
    await expect(
      canvas.getByText("Press Generate to use it"),
    ).toBeVisible();
  },
});

/**
 * Arrow keys walk the group, and the whole group is one tab stop: from the
 * selected radio, Tab leaves it instead of stepping through the rest.
 */
export const Keyboard = meta.story({
  render: () => (
    <div>
      <ControlsDemo withGenerate={false} />
      <button type="button">After the group</button>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const analogous = canvas.getByRole("radio", { name: "Analogous" });
    analogous.focus();

    await userEvent.keyboard("{ArrowRight}");
    const next = canvas.getByRole("radio", { name: "Complementary" });
    await expect(next).toBeChecked();
    await expect(next).toHaveFocus();

    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: "After the group" }),
    ).toHaveFocus();
  },
});

export const Dark = meta.story({
  globals: { theme: "dark" },
  render: () => <ControlsDemo />,
});
