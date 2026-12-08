import { useState } from "react";
import preview from "../../../../.storybook/preview";
import { expect, fn, waitFor } from "storybook/test";
import { PALETTE_MODES } from "../../../lib/paletteModes";
import { PaletteTypeButton } from "./PaletteTypeButton";
import "./PaletteTypeButton.stories.css";

const meta = preview.meta({
  component: PaletteTypeButton,
  tags: ["ai-generated"],
  parameters: { layout: "centered" },
});

const analogous = PALETTE_MODES.find((mode) => mode.id === "analogous")!;
const triadic = PALETTE_MODES.find((mode) => mode.id === "triadic")!;

/** The design's phone trigger: 236 wide, closed, showing the selected mode. */
export const Default = meta.story({
  args: { mode: analogous, onClick: fn() },
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole("button", {
      name: "Palette type Analogous",
    });
    // A disclosure starts closed, and the name says what it opens.
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
});

/**
 * Keyboard focus shows the shared 3px focus ring. A test cannot replay the
 * browser's last-input modality, so the story asks for `focusVisible`; the
 * selector under test is still the real one.
 */
export const FocusRing = meta.story({
  args: { mode: analogous },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Palette type Analogous",
    });
    button.focus({ focusVisible: true });

    await expect(button).toHaveFocus();
    await expect(button.matches(":focus-visible")).toBe(true);
    await waitFor(() => {
      expect(getComputedStyle(button).outlineColor).toBe("rgb(106, 43, 201)");
    });
    await expect(getComputedStyle(button).outlineWidth).toBe("3px");
  },
});

/**
 * The menu is open. The 2px inset ring follows `aria-expanded`, so the caller
 * never sets a visual flag that could lag behind the semantics.
 */
export const Open = meta.story({
  args: { mode: analogous, "aria-expanded": true },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Palette type Analogous",
    });

    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(button).toHaveAttribute("data-open", "true");
    await expect(getComputedStyle(button).boxShadow).toContain(
      "rgb(84, 91, 99)",
    );
    await expect(getComputedStyle(button).boxShadow).toContain("2px inset");
  },
});

/**
 * Pending means a mode was picked and the next Generate will use it. The small
 * line turns into the green "Tap Generate" nudge, and because it is visible
 * copy it is part of the name too: "Tap Generate Analogous".
 */
export const Pending = meta.story({
  args: { mode: analogous, pending: true },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Tap Generate Analogous",
    });
    const hint = canvas.getByText("Tap Generate", {
      selector: ".palette-type-button__hint",
    });

    await expect(button).not.toHaveAttribute("data-open");
    await expect(hint).toBeVisible();
    await expect(getComputedStyle(hint).color).toBe("rgb(30, 122, 62)");
  },
});

/** The design's Open + Waiting variant: ring and nudge together. */
export const PendingOpen = meta.story({
  args: { mode: analogous, pending: true, "aria-expanded": true },
});

/** Rail is the tighter 176px layout from the same component set. */
export const Rail = meta.story({
  args: { mode: analogous, layout: "rail" },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Palette type Analogous",
    });
    const box = button.getBoundingClientRect();

    await expect(box.width).toBe(176);
    await expect(box.height).toBe(48);
  },
});

/** Rail with the pending nudge, which is the widest small line. */
export const RailPending = meta.story({
  args: { mode: analogous, layout: "rail", pending: true },
});

/**
 * All five modes: the diagram and name swap, while the trigger keeps its width
 * so the row around it does not jump when a mode is picked.
 */
export const Modes = meta.story({
  render: () => (
    <div className="palette-type-button-stack">
      {PALETTE_MODES.map((mode) => (
        <PaletteTypeButton key={mode.id} mode={mode} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const buttons = canvas.getAllByRole("button");
    await expect(buttons).toHaveLength(PALETTE_MODES.length);

    for (const button of buttons) {
      await expect(button.getBoundingClientRect().width).toBe(236);
      // The longest name must not be clipped by the reserved width.
      await expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth);
    }
  },
});

/**
 * The button is controlled: the page owns the popover and flips
 * `aria-expanded`. This wrapper is that page in miniature.
 */
function DisclosureDemo() {
  const [open, setOpen] = useState(false);

  return (
    <PaletteTypeButton
      mode={analogous}
      aria-expanded={open}
      onClick={() => setOpen((value) => !value)}
    />
  );
}

export const Disclosure = meta.story({
  render: () => <DisclosureDemo />,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", {
      name: "Palette type Analogous",
    });

    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(button).toHaveAttribute("data-open", "true");

    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(button).not.toHaveAttribute("data-open");
  },
});

/** In dark mode the resting fill and the pending green both flip token. */
export const Dark = meta.story({
  globals: { theme: "dark" },
  render: () => (
    <div className="palette-type-button-stack">
      <PaletteTypeButton mode={analogous} />
      <PaletteTypeButton mode={triadic} pending aria-expanded />
    </div>
  ),
  play: async ({ canvas }) => {
    const closed = canvas.getByRole("button", {
      name: "Palette type Analogous",
    });
    const pendingHint = canvas.getByText("Tap Generate", {
      selector: ".palette-type-button__hint",
    });

    // The theme decorator flips `data-theme`; the background transitions over
    // --motion-base, so read the settled value.
    await waitFor(() => {
      expect(getComputedStyle(closed).backgroundColor).toBe(
        "rgb(42, 46, 52)",
      );
      expect(getComputedStyle(pendingHint).color).toBe("rgb(88, 179, 116)");
    });
  },
});
