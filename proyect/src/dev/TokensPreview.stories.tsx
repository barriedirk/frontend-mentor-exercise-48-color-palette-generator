import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { TokensPreview } from "./TokensPreview";

const meta = {
  component: TokensPreview,
  tags: ["ai-generated"],
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof TokensPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The whole token layer in one page — the first thing to open after a token change. */
export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 1, name: /paintbox tokens/i }),
    ).toBeVisible();
  },
};

/** Same tokens through the dark selector, to catch a semantic alias that forgot its dark value. */
export const Dark: Story = {
  globals: { theme: "dark" },
};

/**
 * Proves the shared preview loaded `styles/index.css` and not just the reset.
 *
 * `toBeVisible` passes on an unstyled element, so a computed value is the only
 * honest check: the heading must take its colour from `--color-text` and its
 * family from the self-hosted Funnel Sans, never a system fallback.
 */
export const CssCheck: Story = {
  play: async ({ canvas }) => {
    const heading = canvas.getByRole("heading", { level: 1 });

    await expect(getComputedStyle(heading).color).toBe("rgb(27, 31, 36)");
    await expect(getComputedStyle(heading).fontFamily).toContain("Funnel Sans");
  },
};
