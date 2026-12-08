import type { ComponentType } from "react";
import preview from "../../../../.storybook/preview";
import { expect, fn, waitFor } from "storybook/test";
import { Icon } from "../Icon/Icon";
import { Button } from "./Button";
import "./Button.stories.css";

const meta = preview.meta({
  component: Button,
  tags: ["ai-generated"],
  parameters: { layout: "centered" },
});

/* A tab only exists inside a tablist, and axe enforces its parent role. */
const withTabList = (Story: ComponentType) => (
  <div className="button-row" role="tablist" aria-label="View">
    <Story />
  </div>
);

/**
 * The four controls from the design are the same atom: `Header button` and
 * `Header button labelled` are the ghost skin, `Tab` is the tab skin and
 * `Generate` is primary. Their differences are slots, not copies.
 */
export const HeaderButton = meta.story({
  args: {
    icon: <Icon name="undo" />,
    "aria-label": "Undo",
    onClick: fn(),
  },
  play: async ({ canvas, userEvent, args }) => {
    // Icon-only buttons must be named by the caller; without this the axe
    // addon reports a button with no discernible text.
    const button = canvas.getByRole("button", { name: "Undo" });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
});

export const HeaderButtonLabelled = meta.story({
  args: {
    icon: <Icon name="copy-all" />,
    children: "Copy palette",
    onClick: fn(),
  },
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Copy palette" }),
    );
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
});

export const Tab = meta.story({
  args: {
    variant: "tab",
    icon: <Icon name="palette" />,
    children: "Palette",
    role: "tab",
    "aria-selected": false,
  },
  decorators: [withTabList],
});

export const TabSelected = meta.story({
  args: {
    variant: "tab",
    icon: <Icon name="palette" />,
    children: "Palette",
    role: "tab",
    "aria-selected": true,
  },
  decorators: [withTabList],
  play: async ({ canvas }) => {
    // The fill and ring are driven by ARIA, so this asserts both the state a
    // screen reader gets and the hook the CSS uses.
    const tab = canvas.getByRole("tab", { name: "Palette" });
    await expect(tab).toHaveAttribute("aria-selected", "true");
    await expect(tab).toHaveAttribute("data-active", "true");
  },
});

/** Compact is the tablet/mobile tab: same 40px height, 12px inline padding. */
export const TabCompact = meta.story({
  args: {
    variant: "tab",
    size: "sm",
    icon: <Icon name="preview" />,
    children: "Preview",
    role: "tab",
    "aria-selected": false,
  },
  decorators: [withTabList],
});

/** A ghost button that stays on, e.g. the Dark preview toggle. */
export const ToggleOn = meta.story({
  args: {
    icon: <Icon name="moon" />,
    "aria-label": "Dark preview",
    "aria-pressed": true,
    onClick: fn(),
  },
  play: async ({ canvas, userEvent, args }) => {
    const toggle = canvas.getByRole("button", { name: "Dark preview" });
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(toggle).toHaveAttribute("data-active", "true");
    await userEvent.click(toggle);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
});

/**
 * A disclosure that is open takes the same "on" skin as a toggle or tab.
 * `Copy palette` is this state while its menu is open.
 */
export const DisclosureOpen = meta.story({
  args: {
    icon: <Icon name="copy-all" />,
    children: "Copy palette",
    "aria-expanded": true,
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Copy palette" });
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(button).toHaveAttribute("data-active", "true");
  },
});

export const Generate = meta.story({
  args: {
    variant: "primary",
    size: "lg",
    icon: <Icon name="generate" />,
    shortcut: "Space",
    children: "Generate",
    onClick: fn(),
  },
  play: async ({ canvas, userEvent, args }) => {
    const button = canvas.getByRole("button", { name: "Generate" });
    // The chip is visual: the shortcut is announced once, by the button.
    await expect(button).toHaveAttribute("aria-keyshortcuts", "Space");
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
});

/** Medium is the same 48px target without room for the shortcut chip. */
export const GenerateMedium = meta.story({
  args: {
    variant: "primary",
    icon: <Icon name="generate" />,
    children: "Generate",
  },
});

/**
 * Keyboard focus shows the 3px focus ring.
 *
 * The browser decides `:focus-visible` from the last input modality, which a
 * test cannot replay, so the story asks for it with `focus({ focusVisible })`;
 * the selector under test is still the real one. The ring fades in over
 * `--motion-base`, so the assertion waits for the transition instead of
 * sampling its first frame.
 */
export const FocusRing = meta.story({
  args: {
    variant: "tab",
    icon: <Icon name="palette" />,
    children: "Palette",
    role: "tab",
    "aria-selected": true,
  },
  decorators: [withTabList],
  play: async ({ canvas }) => {
    const tab = canvas.getByRole("tab");
    tab.focus({ focusVisible: true });
    await expect(tab).toHaveFocus();
    await expect(tab.matches(":focus-visible")).toBe(true);
    await waitFor(() => {
      expect(getComputedStyle(tab).outlineColor).toBe("rgb(106, 43, 201)");
    });
    await expect(getComputedStyle(tab).outlineWidth).toBe("3px");
  },
});

export const Disabled = meta.story({
  args: {
    icon: <Icon name="undo" />,
    "aria-label": "Undo",
    disabled: true,
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Undo" });
    await expect(button).toBeDisabled();
    await expect(getComputedStyle(button).opacity).toBe("0.4");
  },
});

/**
 * The primary skin is the text colour inverted: in dark mode it becomes light
 * with dark ink. No variant, no second stylesheet.
 */
export const Dark = meta.story({
  globals: { theme: "dark" },
  render: () => (
    <div className="button-row">
      <Button variant="primary" icon={<Icon name="generate" />}>
        Generate
      </Button>
      <Button icon={<Icon name="undo" />} aria-label="Undo" />
    </div>
  ),
  play: async ({ canvas }) => {
    const primary = canvas.getByRole("button", { name: "Generate" });
    // The theme decorator flips `data-theme` and the background transitions
    // over --motion-base, so read the settled value, not the first frame.
    await waitFor(() => {
      expect(getComputedStyle(primary).backgroundColor).toBe(
        "rgb(238, 240, 238)",
      );
      expect(getComputedStyle(primary).color).toBe("rgb(33, 36, 41)");
    });
  },
});
