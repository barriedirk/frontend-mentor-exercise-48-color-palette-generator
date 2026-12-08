import { useState } from "react";
import preview from "../../../../.storybook/preview";
import { expect, fn, waitFor } from "storybook/test";
import type { SwatchCopyHexProps } from "./SwatchCopyHex";
import { SwatchCopyHex } from "./SwatchCopyHex";
import "./SwatchCopyHex.stories.css";

/** The design's widths are content-driven, so allow the font's rounding. */
const near = (actual: number, expected: number) =>
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(1);

const meta = preview.meta({
  component: SwatchCopyHex,
  tags: ["ai-generated"],
  parameters: { layout: "centered" },
  args: { hex: "EEE8DF", ink: "dark", onClick: fn() },
});

/** The design's column swatch: a 28/600 code with its 36px copy target. */
export const Default = meta.story({
  decorators: [
    (Story) => (
      <div
        className="swatch-copy-hex-demo"
        style={{ backgroundColor: "#EEE8DF" }}
      >
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    await document.fonts.ready;
    const button = canvas.getByRole("button", { name: "Copy #EEE8DF" });

    // The code is visible and part of the name; the verb is not on screen.
    await expect(button).toHaveTextContent("#EEE8DF");
    await expect(button.querySelector(".sr-only")).toHaveTextContent("Copy");

    const box = button.getBoundingClientRect();
    near(box.width, 186);
    await expect(box.height).toBe(40);

    const icon = button.querySelector(".swatch-copy-hex__icon")!;
    await expect(icon.getBoundingClientRect().width).toBe(36);
    await expect(button.querySelector('[data-icon="copy"]')).not.toBeNull();
    await expect(button.querySelector('[data-icon="check"]')).toBeNull();

    await expect(getComputedStyle(button).color).toBe("rgb(27, 31, 36)");
    await expect(getComputedStyle(button).backgroundColor).toBe(
      "rgba(0, 0, 0, 0)",
    );
    await expect(getComputedStyle(button).textDecorationLine).toBe("none");
  },
});

/**
 * A successful copy turns the icon into a tick for 1.2s. The name stays "Copy
 * #EEE8DF": the action has not changed, and the page's toast is what
 * announces that it happened.
 */
export const Copied = meta.story({
  args: { copied: true },
  decorators: [
    (Story) => (
      <div
        className="swatch-copy-hex-demo"
        style={{ backgroundColor: "#EEE8DF" }}
      >
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    await document.fonts.ready;
    const button = canvas.getByRole("button", { name: "Copy #EEE8DF" });

    await expect(button).toHaveAttribute("data-copied", "true");
    await expect(button.querySelector('[data-icon="check"]')).not.toBeNull();
    await expect(button.querySelector('[data-icon="copy"]')).toBeNull();
    near(button.getBoundingClientRect().width, 186);
  },
});

/** The light ink on a dark swatch: code and icon both take #FFFFFF. */
export const Light = meta.story({
  args: { hex: "87294D", ink: "light" },
  decorators: [
    (Story) => (
      <div
        className="swatch-copy-hex-demo"
        style={{ backgroundColor: "#87294D" }}
      >
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Copy #87294D" });

    await expect(getComputedStyle(button).color).toBe("rgb(255, 255, 255)");
    await expect(button.getBoundingClientRect().height).toBe(40);
  },
});

/** The 22/700 strip code: a 145 × 40 control with a 28px copy target. */
export const Small = meta.story({
  args: { size: "small" },
  decorators: [
    (Story) => (
      <div
        className="swatch-copy-hex-demo"
        style={{ backgroundColor: "#EEE8DF" }}
      >
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    await document.fonts.ready;
    const button = canvas.getByRole("button", { name: "Copy #EEE8DF" });

    const box = button.getBoundingClientRect();
    near(box.width, 145);
    await expect(box.height).toBe(40);
    await expect(getComputedStyle(button).fontSize).toBe("22px");
    await expect(getComputedStyle(button).fontWeight).toBe("700");
    await expect(
      button.querySelector(".swatch-copy-hex__icon")!.getBoundingClientRect()
        .width,
    ).toBe(28);
  },
});

/**
 * The Preview strip instance hides the icon: the code alone is the target and
 * the control shrinks to it. The name still carries the verb, so a screen
 * reader knows what pressing it does.
 */
export const Strip = meta.story({
  args: { size: "small", showIcon: false },
  decorators: [
    (Story) => (
      <div
        className="swatch-copy-hex-demo"
        style={{ backgroundColor: "#EEE8DF" }}
      >
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    await document.fonts.ready;
    const button = canvas.getByRole("button", { name: "Copy #EEE8DF" });

    await expect(button.querySelector(".swatch-copy-hex__icon")).toBeNull();
    near(button.getBoundingClientRect().width, 113);
  },
});

/**
 * Keyboard focus shows the design's 2/3/2 ink ring, 7px outside the control.
 * The base violet outline is replaced rather than stacked, as on the lock.
 */
export const FocusRing = meta.story({
  decorators: [
    (Story) => (
      <div
        className="swatch-copy-hex-demo"
        style={{ backgroundColor: "#EEE8DF" }}
      >
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Copy #EEE8DF" });
    button.focus({ focusVisible: true });

    await expect(button).toHaveFocus();
    await expect(button.matches(":focus-visible")).toBe(true);
    await expect(getComputedStyle(button).outlineStyle).toBe("none");

    await waitFor(() => {
      expect(getComputedStyle(button, "::after").opacity).toBe("1");
    });

    const ring = getComputedStyle(button, "::after");
    await expect(ring.inset).toBe("-7px");
    await expect(ring.boxShadow).toContain(
      "rgb(27, 31, 36) 0px 0px 0px 2px inset",
    );
    await expect(ring.boxShadow).toContain(
      "rgb(255, 255, 255) 0px 0px 0px 5px inset",
    );
  },
});

function CopyDemo({ onClick }: Pick<SwatchCopyHexProps, "onClick">) {
  const [copied, setCopied] = useState(false);

  return (
    <SwatchCopyHex
      hex="EEE8DF"
      ink="dark"
      copied={copied}
      onClick={(event) => {
        onClick?.(event);
        setCopied(true);
      }}
    />
  );
}

/** One control: pressing the code or the icon fires a single callback. */
export const CopyAction = meta.story({
  decorators: [
    (Story) => (
      <div
        className="swatch-copy-hex-demo"
        style={{ backgroundColor: "#EEE8DF" }}
      >
        <Story />
      </div>
    ),
  ],
  render: (args) => <CopyDemo onClick={args.onClick} />,
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole("button", { name: "Copy #EEE8DF" });

    await userEvent.click(button);

    await expect(args.onClick).toHaveBeenCalledTimes(1);
    await expect(button).toHaveAttribute("data-copied", "true");
    await expect(button.querySelector('[data-icon="check"]')).not.toBeNull();
  },
});

/**
 * Both inks and both sizes, including the strip's icon-less code. The ink is
 * a property of the swatch, not of the page theme, so the controls read the
 * same in light and dark Storybook themes.
 */
export const AllStates = meta.story({
  render: () => (
    <div className="swatch-copy-hex-gallery">
      <div
        className="swatch-copy-hex-gallery__row"
        style={{ backgroundColor: "#EEE8DF" }}
      >
        <SwatchCopyHex hex="EEE8DF" ink="dark" />
        <SwatchCopyHex hex="EEE8DF" ink="dark" copied />
        <SwatchCopyHex hex="EEE8DF" ink="dark" size="small" />
        <SwatchCopyHex hex="EEE8DF" ink="dark" size="small" showIcon={false} />
      </div>

      <div
        className="swatch-copy-hex-gallery__row"
        style={{ backgroundColor: "#B6363F" }}
      >
        <SwatchCopyHex hex="B6363F" ink="light" />
        <SwatchCopyHex hex="B6363F" ink="light" copied />
        <SwatchCopyHex hex="B6363F" ink="light" size="small" />
        <SwatchCopyHex hex="B6363F" ink="light" size="small" showIcon={false} />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("button")).toHaveLength(8);
  },
});
