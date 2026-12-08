import { useState } from "react";
import type { ComponentType } from "react";
import preview from "../../../../.storybook/preview";
import { expect, fn, waitFor } from "storybook/test";
import { CopyOption } from "./CopyOption";
import "./CopyOption.stories.css";

const meta = preview.meta({
  component: CopyOption,
  tags: ["ai-generated"],
  parameters: { layout: "centered" },
});

const CSS_VARIABLES = {
  format: "CSS variables",
  preview: "--color-1: #EEE8DF;",
};

/* The three payloads of the real `Copy palette menu`. */
const FORMATS = [
  CSS_VARIABLES,
  { format: "Hex codes", preview: "#EEE8DF, #D8A38C, #B6363F…" },
  { format: "A link to this palette", preview: "Opens these exact colours" },
];

const LONG_PREVIEW = "#EEE8DF, #D8A38C, #B6363F, #87294D, #2F5D50";

/* A row fills its menu; the design's row is 256 wide. */
const inMenuColumn = (Story: ComponentType) => (
  <div className="copy-option-frame">
    <Story />
  </div>
);

/** The resting row: title, preview, and a click that reports the format. */
export const Default = meta.story({
  args: { ...CSS_VARIABLES, onClick: fn() },
  decorators: [inMenuColumn],
  play: async ({ canvas, userEvent, args }) => {
    const option = canvas.getByRole("button", { name: "CSS variables" });

    await expect(option).not.toHaveAttribute("data-copied");
    // The sample is the description, not part of the name.
    await expect(option).toHaveAccessibleDescription(CSS_VARIABLES.preview);
    await expect(option.querySelector("svg[data-icon='check']")).toBeNull();

    await userEvent.click(option);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
});

/**
 * After a successful clipboard write: the check appears beside the title. It is
 * decorative, so the name and description do not change; the toast speaks.
 */
export const Copied = meta.story({
  args: { ...CSS_VARIABLES, copied: true },
  decorators: [inMenuColumn],
  play: async ({ canvas }) => {
    const option = canvas.getByRole("button", { name: "CSS variables" });
    const check = option.querySelector("svg[data-icon='check']");

    await expect(option).toHaveAttribute("data-copied", "true");
    await expect(check).not.toBeNull();
    await expect(check?.getAttribute("aria-hidden")).toBe("true");
    await expect(option).toHaveAccessibleDescription(CSS_VARIABLES.preview);
  },
});

/** Keyboard focus shows the shared 3px ring at a 2px offset. */
export const FocusRing = meta.story({
  args: CSS_VARIABLES,
  decorators: [inMenuColumn],
  play: async ({ canvas }) => {
    const option = canvas.getByRole("button", { name: "CSS variables" });
    option.focus({ focusVisible: true });

    await expect(option).toHaveFocus();
    await expect(option.matches(":focus-visible")).toBe(true);
    await waitFor(() => {
      expect(getComputedStyle(option).outlineColor).toBe("rgb(106, 43, 201)");
    });
    await expect(getComputedStyle(option).outlineWidth).toBe("3px");
  },
});

/** The page owns `copied`: a click turns the check on. */
export const CopiedOnClick = meta.story({
  decorators: [inMenuColumn],
  render: () => <CopyOnClickDemo />,
  play: async ({ canvas, userEvent }) => {
    const option = canvas.getByRole("button", { name: "Hex codes" });
    await expect(option).not.toHaveAttribute("data-copied");

    await userEvent.click(option);

    await expect(option).toHaveAttribute("data-copied", "true");
    await expect(option.querySelector("svg[data-icon='check']")).not.toBeNull();
  },
});

/** Enter activates the native button, so no key handler is needed. */
export const KeyboardActivation = meta.story({
  decorators: [inMenuColumn],
  render: () => <CopyOnClickDemo />,
  play: async ({ canvas, userEvent }) => {
    const option = canvas.getByRole("button", { name: "Hex codes" });
    option.focus();

    await userEvent.keyboard("{Enter}");

    await expect(option).toHaveAttribute("data-copied", "true");
  },
});

/** The three real payloads in a menu: each row fills it, none widens it. */
export const InMenu = meta.story({
  render: () => (
    <div className="copy-option-menu">
      {FORMATS.map((format) => (
        <CopyOption key={format.format} {...format} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const options = canvas.getAllByRole("button");
    await expect(options).toHaveLength(FORMATS.length);

    const width = options[0]!.getBoundingClientRect().width;
    for (const option of options) {
      await expect(option.getBoundingClientRect().width).toBe(width);
      // The row clips its own text instead of making the menu wider.
      await expect(option.scrollWidth).toBeLessThanOrEqual(option.clientWidth);
    }

    await expect(options[2]!).toHaveAccessibleDescription(
      "Opens these exact colours",
    );
  },
});

/** A long payload truncates visually while the description keeps it whole. */
export const LongPreview = meta.story({
  render: () => (
    <div className="copy-option-narrow">
      <CopyOption format="Hex codes" preview={LONG_PREVIEW} />
    </div>
  ),
  play: async ({ canvas }) => {
    const option = canvas.getByRole("button", { name: "Hex codes" });
    const sample = option.querySelector(".copy-option__preview");

    await waitFor(() => {
      expect(sample?.scrollWidth ?? 0).toBeGreaterThan(sample?.clientWidth ?? 0);
    });
    await expect(option).toHaveAccessibleDescription(LONG_PREVIEW);
    // One line: truncation must not wrap the row taller.
    await expect(option.getBoundingClientRect().height).toBeLessThan(62);
  },
});

/** In dark mode the muted sample and the ink both flip token. */
export const Dark = meta.story({
  globals: { theme: "dark" },
  decorators: [inMenuColumn],
  render: () => (
    <div className="copy-option-stack">
      <CopyOption {...CSS_VARIABLES} />
      <CopyOption
        format="Hex codes"
        preview="#EEE8DF, #D8A38C, #B6363F…"
        copied
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const option = canvas.getByRole("button", { name: "CSS variables" });
    const sample = option.querySelector(".copy-option__preview");

    await waitFor(() => {
      expect(sample && getComputedStyle(sample).color).toBe(
        "rgb(149, 156, 164)",
      );
      expect(getComputedStyle(option).color).toBe("rgb(238, 240, 238)");
    });
  },
});

/** A page in miniature: the clipboard result is the page's state. */
function CopyOnClickDemo() {
  const [copied, setCopied] = useState(false);

  return (
    <CopyOption
      format="Hex codes"
      preview="#EEE8DF, #D8A38C, #B6363F…"
      copied={copied}
      onClick={() => setCopied(true)}
    />
  );
}
