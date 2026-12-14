import { useState } from "react";
import type { ComponentType } from "react";
import preview from "../../../../.storybook/preview";
import { expect, fn } from "storybook/test";
import { Swatch } from "./Swatch";
import "./Swatch.stories.css";

/** The design's widths are content-driven, so allow the font's rounding. */
const near = (actual: number, expected: number) =>
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(1);

/**
 * A sized frame. The swatch queries its own width, so the frame is the only
 * thing a story has to set: no layout prop, no viewport mock.
 */
const frame = (size: string) => (Story: ComponentType) => (
  <div className={`swatch-demo swatch-demo--${size}`}>
    <Story />
  </div>
);

const meta = preview.meta({
  component: Swatch,
  tags: ["ai-generated"],
  parameters: { layout: "centered" },
  args: { hex: "EEE8DF" },
});

/**
 * The desktop palette's column: 259 × 679, the code as the bottom anchor and
 * the labelled lock above it. The lock's edge sits on the code's text edge.
 */
export const Column = meta.story({
  decorators: [frame("column")],
  play: async ({ canvas }) => {
    await document.fonts.ready;
    const lock = canvas.getByRole("button", { name: "Lock #EEE8DF" });
    const hex = canvas.getByRole("button", { name: "Copy #EEE8DF" });
    const swatch = lock.closest(".swatch")!;

    const box = swatch.getBoundingClientRect();
    await expect(box.width).toBe(259);
    await expect(box.height).toBe(679);
    await expect(lock.getBoundingClientRect().left - box.left).toBe(16);
    await expect(hex.getBoundingClientRect().left - box.left).toBe(8);
    await expect(lock.getBoundingClientRect().top).toBeLessThan(
      hex.getBoundingClientRect().top,
    );
    await expect(swatch.querySelector(".swatch-lock__label")).not.toBeNull();
  },
});

/**
 * The phone's row at 351px: the code leads, and the lock collapses to its
 * 40px circle. The word stays in the name even when it is not on screen.
 */
export const Row = meta.story({
  decorators: [frame("row")],
  play: async ({ canvas }) => {
    await document.fonts.ready;
    const lock = canvas.getByRole("button", { name: "Lock #EEE8DF" });
    const hex = canvas.getByRole("button", { name: "Copy #EEE8DF" });
    const swatch = lock.closest(".swatch")!;
    const label = lock.querySelector(".swatch-lock__label")!;

    await expect(swatch.getBoundingClientRect().width).toBe(351);
    await expect(lock.getBoundingClientRect().width).toBe(40);
    near(hex.getBoundingClientRect().width, 186);
    await expect(getComputedStyle(label).position).toBe("absolute");
    await expect(hex.getBoundingClientRect().left).toBeLessThan(
      lock.getBoundingClientRect().left,
    );
  },
});

/**
 * The 183px column a 1060-wide window leaves: the palette still draws five
 * columns, so the code steps down to the 22/700 preset and its 28px icon
 * instead of spilling over the colour. The large code needs 210px of swatch.
 */
export const ColumnNarrow = meta.story({
  decorators: [frame("column-narrow")],
  play: async ({ canvas }) => {
    await document.fonts.ready;
    const hex = canvas.getByRole("button", { name: "Copy #EEE8DF" });
    const swatch = hex.closest(".swatch")!;
    const icon = hex.querySelector(".swatch-copy-hex__icon")!;

    await expect(getComputedStyle(hex).fontSize).toBe("22px");
    await expect(getComputedStyle(icon).display).toBe("flex");
    await expect(icon.getBoundingClientRect().width).toBe(28);
    near(hex.getBoundingClientRect().width, 144);
    await expect(hex.getBoundingClientRect().right).toBeLessThan(
      swatch.getBoundingClientRect().right,
    );
  },
});

/**
 * The 131px column of the 768 tablet: at 22px the code and the icon still need
 * 169px, so the icon goes and the code holds the line alone. The name still
 * says "Copy", so the affordance survives without the glyph.
 */
export const ColumnTight = meta.story({
  decorators: [frame("column-tight")],
  play: async ({ canvas }) => {
    await document.fonts.ready;
    const hex = canvas.getByRole("button", { name: "Copy #EEE8DF" });
    const swatch = hex.closest(".swatch")!;
    const icon = hex.querySelector(".swatch-copy-hex__icon")!;

    await expect(getComputedStyle(icon).display).toBe("none");
    await expect(getComputedStyle(hex).fontSize).toBe("22px");
    near(hex.getBoundingClientRect().width, 113);
    await expect(hex.getBoundingClientRect().right).toBeLessThan(
      swatch.getBoundingClientRect().right,
    );
  },
});

/** The tablet's 704px row: there is room, so the lock keeps its word. */
export const RowLabelled = meta.story({
  decorators: [frame("row-labelled")],
  play: async ({ canvas }) => {
    await document.fonts.ready;
    const lock = canvas.getByRole("button", { name: "Lock #EEE8DF" });
    const label = lock.querySelector(".swatch-lock__label")!;

    await expect(lock.getBoundingClientRect().width).toBe(122);
    await expect(getComputedStyle(label).position).toBe("static");
  },
});

/** A dark swatch: the fill is the palette's colour and the ink is light. */
export const RowLight = meta.story({
  args: { hex: "87294D", ink: "light" },
  decorators: [frame("row")],
  play: async ({ canvas }) => {
    const hex = canvas.getByRole("button", { name: "Copy #87294D" });
    const swatch = hex.closest(".swatch")!;

    await expect(getComputedStyle(swatch).backgroundColor).toBe(
      "rgb(135, 41, 77)",
    );
    await expect(getComputedStyle(hex).color).toBe("rgb(255, 255, 255)");
  },
});

/**
 * The desktop Preview strip: the small code alone is the target, and the lock
 * is the 40px circle. The copy icon is not drawn, as the design does.
 */
export const Strip = meta.story({
  args: { context: "preview" },
  decorators: [frame("strip")],
  play: async ({ canvas }) => {
    await document.fonts.ready;
    const hex = canvas.getByRole("button", { name: "Copy #EEE8DF" });
    const lock = canvas.getByRole("button", { name: "Lock #EEE8DF" });

    near(hex.getBoundingClientRect().width, 113);
    await expect(hex.querySelector('[data-icon="copy"]')).toBeNull();
    await expect(lock.getBoundingClientRect().width).toBe(40);
    // The code is painted first even though Lock stays first in the DOM.
    await expect(hex.getBoundingClientRect().left).toBeLessThan(
      lock.getBoundingClientRect().left,
    );
  },
});

/** The tablet strip at 131px: the lock is the whole visible control. */
export const StripIcon = meta.story({
  args: { context: "preview" },
  decorators: [frame("strip-icon")],
  play: async ({ canvas }) => {
    const lock = canvas.getByRole("button", { name: "Lock #EEE8DF" });

    await expect(lock.getBoundingClientRect().width).toBe(40);
    // The hidden code is out of the accessibility tree, not just off screen.
    await expect(canvas.queryByRole("button", { name: /Copy/ })).toBeNull();
  },
});

/** The phone strip at 64 × 56: the lock fills the tile, the dot stays 32px. */
export const StripCompact = meta.story({
  args: { context: "preview" },
  decorators: [frame("strip-compact")],
  play: async ({ canvas }) => {
    const lock = canvas.getByRole("button", { name: "Lock #EEE8DF" });
    const dot = lock.querySelector(".swatch-lock__dot")!;

    await expect(lock.getBoundingClientRect().width).toBe(64);
    await expect(lock.getBoundingClientRect().height).toBe(56);
    await expect(dot.getBoundingClientRect().width).toBe(32);
    await expect(canvas.queryByRole("button", { name: /Copy/ })).toBeNull();
  },
});

/**
 * After a successful clipboard write the icon becomes a tick. The page owns
 * that state; a failure leaves the copy glyph in place.
 */
export const Copied = meta.story({
  args: { copied: true },
  decorators: [frame("row")],
  play: async ({ canvas }) => {
    const hex = canvas.getByRole("button", { name: "Copy #EEE8DF" });

    await expect(hex).toHaveAttribute("data-copied", "true");
    await expect(hex.querySelector('[data-icon="check"]')).not.toBeNull();
    await expect(hex.querySelector('[data-icon="copy"]')).toBeNull();
  },
});

/** The swatch is presentational: each control reports its intent to the page. */
export const Actions = meta.story({
  args: { onCopy: fn(), onToggleLock: fn() },
  decorators: [frame("row")],
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Copy #EEE8DF" }),
    );
    await expect(args.onCopy).toHaveBeenCalledTimes(1);

    await userEvent.click(
      canvas.getByRole("button", { name: "Lock #EEE8DF" }),
    );
    await expect(args.onToggleLock).toHaveBeenCalledTimes(1);
  },
});

/**
 * The spec's order is Lock, then its code. The DOM keeps that order in every
 * layout, so the tab sequence is the same at each breakpoint.
 */
export const TabOrder = meta.story({
  decorators: [frame("column")],
  play: async ({ canvas, userEvent }) => {
    const lock = canvas.getByRole("button", { name: "Lock #EEE8DF" });
    const hex = canvas.getByRole("button", { name: "Copy #EEE8DF" });

    lock.focus();
    await userEvent.tab();
    await expect(hex).toHaveFocus();
  },
});

/** The palette store in miniature: the swatch re-renders from the page's state. */
function ToggleDemo() {
  const [locked, setLocked] = useState(false);
  const [copied, setCopied] = useState(false);

  return (
    <Swatch
      hex="EEE8DF"
      locked={locked}
      copied={copied}
      onToggleLock={() => setLocked((value) => !value)}
      onCopy={() => setCopied(true)}
    />
  );
}

export const Toggle = meta.story({
  decorators: [frame("row")],
  render: () => <ToggleDemo />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Lock #EEE8DF" }),
    );
    const locked = canvas.getByRole("button", { name: "Locked #EEE8DF" });
    await expect(locked).toHaveAttribute("aria-pressed", "true");

    const hex = canvas.getByRole("button", { name: "Copy #EEE8DF" });
    await userEvent.click(hex);
    await expect(hex.querySelector('[data-icon="check"]')).not.toBeNull();
  },
});

/** Both inks and every layout in one review board. */
export const AllStates = meta.story({
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="swatch-gallery">
      <div className="swatch-demo swatch-demo--column-gallery">
        <Swatch hex="EEE8DF" />
      </div>

      <div className="swatch-gallery__stack">
        <div className="swatch-demo swatch-demo--row">
          <Swatch hex="D8A38C" locked />
        </div>

        <div className="swatch-demo swatch-demo--strip">
          <Swatch hex="B6363F" ink="light" context="preview" />
        </div>

        <div className="swatch-gallery__line">
          <div className="swatch-demo swatch-demo--strip-icon">
            <Swatch hex="87294D" ink="light" context="preview" locked />
          </div>

          <div className="swatch-demo swatch-demo--strip-compact">
            <Swatch hex="551B45" ink="light" context="preview" />
          </div>
        </div>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    // Two controls in each full swatch, one in each lock-only strip.
    await expect(canvas.getAllByRole("button")).toHaveLength(8);
  },
});
