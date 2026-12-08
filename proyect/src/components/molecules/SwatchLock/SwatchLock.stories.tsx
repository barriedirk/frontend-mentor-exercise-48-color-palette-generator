import { useState } from "react";
import preview from "../../../../.storybook/preview";
import { expect } from "storybook/test";
import { SwatchLock } from "./SwatchLock";
import "./SwatchLock.stories.css";

const meta = preview.meta({
  component: SwatchLock,
  tags: ["ai-generated"],
  parameters: { layout: "centered" },
  args: { hex: "EEE8DF", ink: "dark" },
});

/** The dark-ink swatch from the design: the light cream of the first well. */
export const Default = meta.story({
  decorators: [
    (Story) => (
      <div className="swatch-lock-demo" style={{ backgroundColor: "#EEE8DF" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Lock #EEE8DF" });

    // A toggle starts unpressed, and the visible word is part of its name.
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await expect(button).not.toHaveAttribute("data-locked");
    await expect(button).toHaveTextContent("Lock");

    const box = button.getBoundingClientRect();
    await expect(box.width).toBe(122);
    await expect(box.height).toBe(40);

    const open = button.querySelector('[data-icon="lock-open"]')!;
    const closed = button.querySelector('[data-icon="lock-closed"]')!;
    await expect(getComputedStyle(open).display).not.toBe("none");
    await expect(getComputedStyle(closed).display).toBe("none");

    await expect(getComputedStyle(button).color).toBe("rgb(27, 31, 36)");
    await expect(getComputedStyle(button).backgroundColor).toBe(
      "rgba(0, 0, 0, 0)",
    );
    await expect(getComputedStyle(button).boxShadow).toContain("inset");
  },
});

/**
 * The locked state on a dark swatch: the fill takes the light ink, the content
 * takes the dark one, and the padlock is shut.
 */
export const Locked = meta.story({
  args: { hex: "B6363F", ink: "light", locked: true },
  decorators: [
    (Story) => (
      <div className="swatch-lock-demo" style={{ backgroundColor: "#B6363F" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Locked #B6363F" });

    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(button).toHaveAttribute("data-locked", "true");
    await expect(button).toHaveTextContent("Locked");

    const open = button.querySelector('[data-icon="lock-open"]')!;
    const closed = button.querySelector('[data-icon="lock-closed"]')!;
    await expect(getComputedStyle(open).display).toBe("none");
    await expect(getComputedStyle(closed).display).not.toBe("none");

    await expect(getComputedStyle(button).backgroundColor).toBe(
      "rgb(255, 255, 255)",
    );
    await expect(getComputedStyle(button).color).toBe("rgb(27, 31, 36)");
    await expect(getComputedStyle(button).boxShadow).toContain(
      "rgb(255, 255, 255)",
    );
  },
});

/** The row/strip lock: a 40 × 40 circle with no visible word. */
export const Icon = meta.story({
  args: { hex: "D8A38C", ink: "dark", size: "icon" },
  decorators: [
    (Story) => (
      <div className="swatch-lock-demo" style={{ backgroundColor: "#D8A38C" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Lock #D8A38C" });

    const box = button.getBoundingClientRect();
    await expect(box.width).toBe(40);
    await expect(box.height).toBe(40);

    // The word is still the accessible name, but it is not on screen.
    await expect(button.querySelector(".swatch-lock__label")).toBeNull();
    await expect(button).toHaveTextContent("Lock");
  },
});

/** The same circle locked on a dark swatch, so the fill inverts to light ink. */
export const IconLocked = meta.story({
  args: { hex: "87294D", ink: "light", size: "icon", locked: true },
  decorators: [
    (Story) => (
      <div className="swatch-lock-demo" style={{ backgroundColor: "#87294D" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Locked #87294D" });

    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(button.getBoundingClientRect().width).toBe(40);
    await expect(getComputedStyle(button).backgroundColor).toBe(
      "rgb(255, 255, 255)",
    );
  },
});

/**
 * The phone preview strip's lock is the whole 64 × 56 tile: a 32px dot with
 * the padlock, so the colour still shows around it when locked.
 */
export const Compact = meta.story({
  args: { size: "compact" },
  decorators: [
    (Story) => (
      <div className="swatch-lock-tile" style={{ backgroundColor: "#EEE8DF" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Lock #EEE8DF" });
    const dot = button.querySelector(".swatch-lock__dot")!;

    await expect(button.getBoundingClientRect().width).toBe(64);
    await expect(button.getBoundingClientRect().height).toBe(56);
    await expect(dot.getBoundingClientRect().width).toBe(32);
    await expect(dot.getBoundingClientRect().height).toBe(32);

    // At rest the tile has no edge of its own; the swatch draws that.
    await expect(getComputedStyle(button).boxShadow).toBe("none");
    await expect(getComputedStyle(button).backgroundColor).toBe(
      "rgba(0, 0, 0, 0)",
    );
  },
});

/** A locked compact tile: the dot fills with ink, the tile keeps its colour. */
export const CompactLocked = meta.story({
  args: { hex: "B6363F", ink: "light", size: "compact", locked: true },
  decorators: [
    (Story) => (
      <div className="swatch-lock-tile" style={{ backgroundColor: "#B6363F" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Locked #B6363F" });
    const dot = button.querySelector(".swatch-lock__dot")!;

    await expect(getComputedStyle(button).backgroundColor).toBe(
      "rgba(0, 0, 0, 0)",
    );
    await expect(getComputedStyle(dot).backgroundColor).toBe(
      "rgb(255, 255, 255)",
    );
    await expect(getComputedStyle(dot).color).toBe("rgb(27, 31, 36)");
  },
});

/** The landscape row's smaller dot: 20px with a 16px padlock. */
export const CompactSmall = meta.story({
  args: { size: "compact-small" },
  decorators: [
    (Story) => (
      <div className="swatch-lock-tile" style={{ backgroundColor: "#EEE8DF" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Lock #EEE8DF" });
    const dot = button.querySelector(".swatch-lock__dot")!;
    const icon = button.querySelector('[data-icon="lock-open"]')!;

    await expect(dot.getBoundingClientRect().width).toBe(20);
    await expect(icon.getBoundingClientRect().width).toBe(16);
  },
});

/** The compact-small dot in its locked state. */
export const CompactSmallLocked = meta.story({
  args: { hex: "87294D", ink: "light", size: "compact-small", locked: true },
  decorators: [
    (Story) => (
      <div className="swatch-lock-tile" style={{ backgroundColor: "#87294D" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Locked #87294D" });
    const dot = button.querySelector(".swatch-lock__dot")!;

    await expect(dot.getBoundingClientRect().width).toBe(20);
    await expect(getComputedStyle(dot).backgroundColor).toBe(
      "rgb(255, 255, 255)",
    );
  },
});

/**
 * Keyboard focus shows the design's three-band ink ring: 2px ink, 3px light
 * separator, 2px ink. The base violet outline is replaced, not stacked.
 */
export const FocusRing = meta.story({
  decorators: [
    (Story) => (
      <div className="swatch-lock-demo" style={{ backgroundColor: "#EEE8DF" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Lock #EEE8DF" });
    button.focus({ focusVisible: true });

    await expect(button).toHaveFocus();
    await expect(button.matches(":focus-visible")).toBe(true);
    await expect(getComputedStyle(button).outlineStyle).toBe("none");

    const ring = getComputedStyle(button, "::after");
    await expect(ring.opacity).toBe("1");
    await expect(ring.boxShadow).toContain("inset");
    await expect(ring.boxShadow).toContain("rgb(27, 31, 36)");
    await expect(ring.boxShadow).toContain("rgb(255, 255, 255)");
  },
});

/**
 * The component is controlled: the palette store owns `locked` and this
 * wrapper is that store in miniature. Clicking swaps the word, the padlock and
 * `aria-pressed` together.
 */
function ToggleDemo() {
  const [locked, setLocked] = useState(false);

  return (
    <SwatchLock
      hex="EEE8DF"
      locked={locked}
      onClick={() => setLocked((value) => !value)}
    />
  );
}

export const Toggle = meta.story({
  decorators: [
    (Story) => (
      <div className="swatch-lock-demo" style={{ backgroundColor: "#EEE8DF" }}>
        <Story />
      </div>
    ),
  ],
  render: () => <ToggleDemo />,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Lock #EEE8DF" });

    await userEvent.click(button);
    const locked = canvas.getByRole("button", { name: "Locked #EEE8DF" });
    await expect(locked).toHaveAttribute("aria-pressed", "true");
    await expect(
      getComputedStyle(
        locked.querySelector('[data-icon="lock-closed"]')!,
      ).display,
    ).not.toBe("none");

    await userEvent.click(locked);
    await expect(
      canvas.getByRole("button", { name: "Lock #EEE8DF" }),
    ).toHaveAttribute("aria-pressed", "false");
  },
});

/**
 * Both inks, both sizes, both lock states. The ink is a property of the
 * swatch, not of the page theme, so the same four controls read the same in
 * light and dark Storybook themes.
 */
export const AllStates = meta.story({
  render: () => (
    <div className="swatch-lock-gallery">
      <div
        className="swatch-lock-gallery__row"
        style={{ backgroundColor: "#EEE8DF" }}
      >
        <SwatchLock hex="EEE8DF" ink="dark" />
        <SwatchLock hex="EEE8DF" ink="dark" locked />
        <SwatchLock hex="EEE8DF" ink="dark" size="icon" />
        <SwatchLock hex="EEE8DF" ink="dark" size="icon" locked />
      </div>

      <div
        className="swatch-lock-gallery__row"
        style={{ backgroundColor: "#B6363F" }}
      >
        <SwatchLock hex="B6363F" ink="light" />
        <SwatchLock hex="B6363F" ink="light" locked />
        <SwatchLock hex="B6363F" ink="light" size="icon" />
        <SwatchLock hex="B6363F" ink="light" size="icon" locked />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    // Every control is a toggle with its own colour in the name.
    await expect(canvas.getAllByRole("button")).toHaveLength(8);
  },
});
